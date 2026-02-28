<?php
declare(strict_types=1);

namespace App\Services;

use App\Models\Order;
use App\Models\ReturnRequest;
use App\Models\ReturnRequestItem;
use App\Models\ReturnEvent;
use Illuminate\Support\Facades\DB;
use App\Mail\ReturnStatusMail;
use App\Services\SecurityAuditService;

class ReturnService
{
    public function __construct(
        private SecurityAuditService $auditService
    ) {}
    public function createReturnRequest(Order $order, array $data): ReturnRequest
    {
        return DB::transaction(function () use ($order, $data) {
            $returnRequest = ReturnRequest::create([
                'order_id' => $order->id,
                'user_id' => $order->user_id,
                'reason' => $data['reason'],
                'reason_details' => $data['reason_details'] ?? null,
                'resolution_type' => $data['resolution_type'] ?? 'refund',
                'status' => ReturnRequest::STATUS_PENDING,
                'images' => $data['images'] ?? [],
            ]);

            foreach ($data['items'] as $item) {
                ReturnRequestItem::create([
                    'return_request_id' => $returnRequest->id,
                    'order_item_id' => $item['order_item_id'],
                    'quantity' => $item['quantity'],
                    'condition' => $item['condition'] ?? 'new',
                ]);
            }

            ReturnEvent::create([
                'return_request_id' => $returnRequest->id,
                'status' => ReturnRequest::STATUS_PENDING,
                'description' => "Return request submitted by customer",
            ]);

            return $returnRequest;
        });
    }

    public function updateStatus(ReturnRequest $returnRequest, string $status, ?string $notes = null): bool
    {
        return DB::transaction(function () use ($returnRequest, $status, $notes) {
            $returnRequest->update([
                'status' => $status,
                'admin_notes' => $notes,
                'approved_at' => ($status === ReturnRequest::STATUS_APPROVED) ? now() : $returnRequest->approved_at,
                'rejected_at' => ($status === ReturnRequest::STATUS_REJECTED) ? now() : $returnRequest->rejected_at,
                'received_at' => ($status === ReturnRequest::STATUS_RECEIVED) ? now() : $returnRequest->received_at,
                'refunded_at' => ($status === ReturnRequest::STATUS_REFUNDED) ? now() : $returnRequest->refunded_at,
            ]);

            ReturnEvent::create([
                'return_request_id' => $returnRequest->id,
                'status' => $status,
                'description' => "Return status updated to " . ucfirst(str_replace('_', ' ', $status)),
                'metadata' => ['notes' => $notes]
            ]);

            $this->auditService->log('return_status_updated', $returnRequest, [
                'status' => $status,
                'notes' => $notes
            ]);

            try {
                Mail::to($returnRequest->user->email)->send(new ReturnStatusMail($returnRequest));
            } catch (\Exception $e) {
                \Log::error("Failed to send return status email: " . $e->getMessage());
            }

            return true;
        });
    }

    public function processRefund(ReturnRequest $returnRequest, int $amount): bool
    {
        if ($returnRequest->status !== ReturnRequest::STATUS_RECEIVED && $returnRequest->status !== ReturnRequest::STATUS_INSPECTED) {
            throw new \Exception("Return must be received/inspected before refunding.");
        }

        return DB::transaction(function () use ($returnRequest, $amount) {
            $this->updateStatus($returnRequest, ReturnRequest::STATUS_REFUNDED, "Refund of " . ($amount / 100) . " processed.");
            $returnRequest->update(['refund_amount' => $amount]);

            $this->auditService->log('return_refund_processed', $returnRequest, [
                'amount' => $amount
            ]);

            return true;
        });
    }
}
