<?php

namespace App\Services;

use App\Models\Order;
use App\Models\ReturnRequest;
use App\Models\ReturnRequestItem;
use App\Models\User;
use App\Mail\ReturnRequestConfirmationMail;
use App\Mail\ReturnApprovedMail;
use App\Mail\ReturnRejectedMail;
use Illuminate\Support\Collection;
use Illuminate\Support\Facades\DB;
use Illuminate\Support\Facades\Log;
use Illuminate\Support\Facades\Mail;

/**
 * ReturnService
 * 
 * Handles return request creation, approval, and processing.
 */
class ReturnService
{
    /**
     * Return window in days
     */
    private int $returnWindow = 7;

    /**
     * Non-returnable categories (example)
     */
    private array $nonReturnableCategories = [];

    public function __construct()
    {
        $this->returnWindow = config('returns.window_days', 7);
        $this->nonReturnableCategories = config('returns.non_returnable_categories', []);
    }

    /**
     * Check if an order is eligible for return
     */
    public function checkEligibility(Order $order): array
    {
        // Rule 1: Order must be delivered
        if ($order->status !== Order::STATUS_DELIVERED) {
            return [
                'eligible' => false,
                'reason' => 'Order has not been delivered yet. Only delivered orders can be returned.',
            ];
        }

        // Rule 2: Within return window
        if (!$order->delivered_at || $order->delivered_at->lt(now()->subDays($this->returnWindow))) {
            return [
                'eligible' => false,
                'reason' => "Return window has expired. Items can only be returned within {$this->returnWindow} days of delivery.",
            ];
        }

        // Rule 3: Not already returned fully
        $activeReturns = $order->returns()
            ->whereIn('status', [
                ReturnRequest::STATUS_APPROVED,
                ReturnRequest::STATUS_PICKUP_SCHEDULED,
                ReturnRequest::STATUS_PICKED_UP,
                ReturnRequest::STATUS_RECEIVED,
                ReturnRequest::STATUS_INSPECTED,
                ReturnRequest::STATUS_REFUND_INITIATED,
                ReturnRequest::STATUS_COMPLETED,
            ])
            ->exists();

        if ($activeReturns) {
            return [
                'eligible' => false,
                'reason' => 'A return request for this order is already in progress or completed.',
            ];
        }

        // Rule 4: Check for non-returnable products
        $nonReturnableItems = $order->items->filter(function ($item) {
            return $item->product && !$item->product->is_returnable;
        });

        if ($nonReturnableItems->isNotEmpty()) {
            return [
                'eligible' => true,
                'partial' => true,
                'reason' => 'Some items in this order are non-returnable.',
                'non_returnable_items' => $nonReturnableItems->map(fn($item) => $item->product->name ?? 'Unknown Product')->toArray(),
                'returnable_items' => $order->items->diff($nonReturnableItems)->values(),
            ];
        }

        return [
            'eligible' => true,
            'return_deadline' => $order->delivered_at->addDays($this->returnWindow)->format('Y-m-d'),
        ];
    }

    /**
     * Create a return request
     */
    public function createReturnRequest(
        Order $order,
        User $user,
        string $type,
        string $reason,
        array $items,
        ?string $reasonDetails = null,
        ?array $pickupAddress = null
    ): ReturnRequest {
        // Verify eligibility
        $eligibility = $this->checkEligibility($order);
        if (!$eligibility['eligible']) {
            throw new \Exception($eligibility['reason']);
        }

        // Verify order belongs to user
        if ($order->user_id !== $user->id) {
            throw new \Exception('Unauthorized: This order does not belong to you.');
        }

        return DB::transaction(function () use ($order, $user, $type, $reason, $items, $reasonDetails, $pickupAddress) {
            // Calculate refund amount
            $refundAmount = 0;
            foreach ($items as $item) {
                $orderItem = $order->items()->find($item['order_item_id']);
                if ($orderItem) {
                    $refundAmount += $orderItem->price * $item['quantity'];
                }
            }

            // Use shipping address as pickup if not provided
            if (!$pickupAddress) {
                $pickupAddress = [
                    'name' => $order->shipping_name,
                    'address_line1' => $order->shipping_address_line1,
                    'address_line2' => $order->shipping_address_line2,
                    'city' => $order->shipping_city,
                    'state' => $order->shipping_state,
                    'pincode' => $order->shipping_pincode,
                    'phone' => $order->shipping_phone,
                ];
            }

            // Create return request
            $returnRequest = ReturnRequest::create([
                'order_id' => $order->id,
                'user_id' => $user->id,
                'type' => $type,
                'reason' => $reason,
                'reason_details' => $reasonDetails,
                'status' => ReturnRequest::STATUS_PENDING,
                'refund_amount' => $refundAmount,
                'pickup_address' => $pickupAddress,
            ]);

            // Create return items
            foreach ($items as $item) {
                ReturnRequestItem::create([
                    'return_request_id' => $returnRequest->id,
                    'order_item_id' => $item['order_item_id'],
                    'quantity' => $item['quantity'],
                    'condition' => $item['condition'] ?? 'unopened',
                    'customer_notes' => $item['notes'] ?? null,
                    'images' => $item['images'] ?? null,
                ]);
            }

            // Create event
            $returnRequest->events()->create([
                'event_type' => 'return_requested',
                'description' => 'Return request submitted by customer',
                'user_id' => $user->id,
                'is_customer_visible' => true,
            ]);

            // Send confirmation email
            try {
                Mail::to($order->shipping_email)->queue(
                    new ReturnRequestConfirmationMail($returnRequest)
                );
            } catch (\Exception $e) {
                Log::error('Failed to send return confirmation email', [
                    'error' => $e->getMessage(),
                    'return_id' => $returnRequest->id,
                ]);
            }

            return $returnRequest;
        });
    }

    /**
     * Approve a return request
     */
    public function approveReturn(ReturnRequest $return, User $approver, ?string $notes = null): void
    {
        if (!$return->isPending()) {
            throw new \Exception('Return request is not in pending status');
        }

        DB::transaction(function () use ($return, $approver, $notes) {
            $return->update([
                'status' => ReturnRequest::STATUS_APPROVED,
                'approved_by' => $approver->id,
                'approved_at' => now(),
                'admin_notes' => $notes,
            ]);

            $return->events()->create([
                'event_type' => 'return_approved',
                'description' => 'Return request approved',
                'user_id' => $approver->id,
                'is_customer_visible' => true,
                'metadata' => ['notes' => $notes],
            ]);

            // Send approval email
            try {
                Mail::to($return->order->shipping_email)->queue(
                    new ReturnApprovedMail($return)
                );
            } catch (\Exception $e) {
                Log::error('Failed to send return approval email', [
                    'error' => $e->getMessage(),
                    'return_id' => $return->id,
                ]);
            }
        });
    }

    /**
     * Reject a return request
     */
    public function rejectReturn(ReturnRequest $return, User $rejector, string $reason): void
    {
        if (!$return->isPending()) {
            throw new \Exception('Return request is not in pending status');
        }

        DB::transaction(function () use ($return, $rejector, $reason) {
            $return->update([
                'status' => ReturnRequest::STATUS_REJECTED,
                'rejected_at' => now(),
                'rejection_reason' => $reason,
            ]);

            $return->events()->create([
                'event_type' => 'return_rejected',
                'description' => "Return request rejected: {$reason}",
                'user_id' => $rejector->id,
                'is_customer_visible' => true,
                'metadata' => ['reason' => $reason],
            ]);

            // Send rejection email
            try {
                Mail::to($return->order->shipping_email)->queue(
                    new ReturnRejectedMail($return)
                );
            } catch (\Exception $e) {
                Log::error('Failed to send return rejection email', [
                    'error' => $e->getMessage(),
                    'return_id' => $return->id,
                ]);
            }
        });
    }

    /**
     * Schedule pickup for approved return
     */
    public function schedulePickup(ReturnRequest $return, array $pickupDetails): void
    {
        if ($return->status !== ReturnRequest::STATUS_APPROVED) {
            throw new \Exception('Return must be approved before scheduling pickup');
        }

        $return->update([
            'status' => ReturnRequest::STATUS_PICKUP_SCHEDULED,
            'pickup_scheduled_at' => $pickupDetails['scheduled_date'] ?? now(),
            'return_courier' => $pickupDetails['courier'] ?? null,
            'return_awb' => $pickupDetails['awb'] ?? null,
            'return_tracking_url' => $pickupDetails['tracking_url'] ?? null,
        ]);

        $return->events()->create([
            'event_type' => 'pickup_scheduled',
            'description' => 'Pickup has been scheduled for your return',
            'is_customer_visible' => true,
            'metadata' => $pickupDetails,
        ]);
    }

    /**
     * Mark return as picked up
     */
    public function markAsPickedUp(ReturnRequest $return): void
    {
        $return->update([
            'status' => ReturnRequest::STATUS_PICKED_UP,
            'picked_up_at' => now(),
        ]);

        $return->events()->create([
            'event_type' => 'return_picked_up',
            'description' => 'Return items have been picked up',
            'is_customer_visible' => true,
        ]);
    }

    /**
     * Mark return as received at warehouse
     */
    public function markAsReceived(ReturnRequest $return): void
    {
        $return->update([
            'status' => ReturnRequest::STATUS_RECEIVED,
            'received_at' => now(),
        ]);

        $return->events()->create([
            'event_type' => 'return_received',
            'description' => 'Return items received at warehouse',
            'is_customer_visible' => true,
        ]);
    }

    /**
     * Process QC inspection
     */
    public function processQC(ReturnRequest $return, array $qcResults, User $inspector): void
    {
        DB::transaction(function () use ($return, $qcResults, $inspector) {
            $allApproved = true;
            $totalRefund = 0;

            foreach ($qcResults['items'] as $itemResult) {
                $item = $return->items()->find($itemResult['item_id']);
                if (!$item)
                    continue;

                $item->update([
                    'qc_status' => $itemResult['status'],
                    'qc_notes' => $itemResult['notes'] ?? null,
                    'approved_refund_amount' => $itemResult['refund_amount'] ?? null,
                ]);

                if ($itemResult['status'] !== ReturnRequestItem::QC_APPROVED) {
                    $allApproved = false;
                }

                $totalRefund += $itemResult['refund_amount'] ?? 0;
            }

            // Determine overall QC status
            $qcStatus = $allApproved
                ? ReturnRequest::QC_PASSED
                : ($totalRefund > 0 ? ReturnRequest::QC_PARTIAL : ReturnRequest::QC_FAILED);

            $return->update([
                'status' => ReturnRequest::STATUS_INSPECTED,
                'inspected_at' => now(),
                'qc_status' => $qcStatus,
                'qc_notes' => $qcResults['notes'] ?? null,
                'refund_amount' => $totalRefund,
            ]);

            $return->events()->create([
                'event_type' => 'qc_completed',
                'description' => "Quality check completed. Status: {$qcStatus}",
                'user_id' => $inspector->id,
                'is_customer_visible' => true,
                'metadata' => [
                    'qc_status' => $qcStatus,
                    'refund_amount' => $totalRefund,
                ],
            ]);
        });
    }

    /**
     * Initiate refund for return
     */
    public function initiateRefund(ReturnRequest $return, string $method, ?string $transactionId = null): void
    {
        if ($return->status !== ReturnRequest::STATUS_INSPECTED) {
            throw new \Exception('Return must be inspected before initiating refund');
        }

        $return->update([
            'status' => ReturnRequest::STATUS_REFUND_INITIATED,
            'refund_initiated_at' => now(),
            'refund_method' => $method,
            'refund_transaction_id' => $transactionId,
        ]);

        $return->events()->create([
            'event_type' => 'refund_initiated',
            'description' => "Refund of ₹{$return->refund_amount} initiated via {$method}",
            'is_customer_visible' => true,
            'metadata' => [
                'amount' => $return->refund_amount,
                'method' => $method,
            ],
        ]);
    }

    /**
     * Complete the return
     */
    public function completeReturn(ReturnRequest $return): void
    {
        $return->update([
            'status' => ReturnRequest::STATUS_COMPLETED,
            'completed_at' => now(),
        ]);

        // Restore inventory if needed
        foreach ($return->items as $item) {
            if ($item->isQcApproved()) {
                $product = $item->orderItem?->product;
                if ($product) {
                    $product->increment('quantity', $item->quantity);
                }
            }
        }

        $return->events()->create([
            'event_type' => 'return_completed',
            'description' => 'Return process completed successfully',
            'is_customer_visible' => true,
        ]);
    }

    /**
     * Cancel a return request
     */
    public function cancelReturn(ReturnRequest $return, User $user, string $reason): void
    {
        if (!$return->canBeCancelled()) {
            throw new \Exception('This return cannot be cancelled at this stage');
        }

        $return->update([
            'status' => ReturnRequest::STATUS_CANCELLED,
        ]);

        $return->events()->create([
            'event_type' => 'return_cancelled',
            'description' => "Return cancelled: {$reason}",
            'user_id' => $user->id,
            'is_customer_visible' => true,
            'metadata' => ['reason' => $reason],
        ]);
    }

    /**
     * Get return statistics
     */
    public function getStats(string $period = 'month'): array
    {
        $startDate = match ($period) {
            'week' => now()->subWeek(),
            'month' => now()->subMonth(),
            'quarter' => now()->subQuarter(),
            default => now()->subMonth(),
        };

        $returns = ReturnRequest::where('created_at', '>=', $startDate);

        return [
            'total_requests' => $returns->count(),
            'pending' => (clone $returns)->byStatus(ReturnRequest::STATUS_PENDING)->count(),
            'approved' => (clone $returns)->byStatus(ReturnRequest::STATUS_APPROVED)->count(),
            'completed' => (clone $returns)->byStatus(ReturnRequest::STATUS_COMPLETED)->count(),
            'rejected' => (clone $returns)->byStatus(ReturnRequest::STATUS_REJECTED)->count(),
            'total_refund_amount' => ReturnRequest::where('created_at', '>=', $startDate)
                ->where('status', ReturnRequest::STATUS_COMPLETED)
                ->sum('refund_amount'),
            'by_reason' => ReturnRequest::where('created_at', '>=', $startDate)
                ->selectRaw('reason, COUNT(*) as count')
                ->groupBy('reason')
                ->pluck('count', 'reason')
                ->toArray(),
        ];
    }
}
