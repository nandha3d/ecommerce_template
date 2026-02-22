<?php

namespace App\Http\Controllers;

use App\Models\Order;
use App\Services\InvoiceService;
use Illuminate\Http\Request;
use Illuminate\Http\Response;
use Illuminate\Support\Facades\Log;
use Symfony\Component\HttpFoundation\BinaryFileResponse;

class InvoiceController extends Controller
{
    public function __construct(
        protected InvoiceService $invoiceService
    ) {
    }

    /**
     * Download invoice for authenticated user.
     * 
     * GET /api/orders/{order}/invoice
     * Requires JWT authentication.
     * User can only download invoices for their own orders.
     *
     * @param Order $order
     * @return BinaryFileResponse
     */
    public function downloadForUser(Order $order): BinaryFileResponse
    {
        // Ensure user owns this order
        if ($order->user_id !== auth()->id()) {
            abort(403, 'You do not have permission to access this invoice.');
        }

        // Only allow invoice for paid orders or COD orders
        if (!$this->canDownloadInvoice($order)) {
            abort(400, 'Invoice is not available for this order status.');
        }

        return $this->generateAndDownload($order);
    }

    /**
     * Download invoice for guest using access token.
     * 
     * GET /api/track/{orderId}/invoice?token=xxx
     * No authentication required, but valid token is mandatory.
     *
     * @param Request $request
     * @param string $orderId
     * @return BinaryFileResponse
     */
    public function downloadForGuest(Request $request, string $orderId): BinaryFileResponse
    {
        $token = $request->query('token');

        if (!$token) {
            abort(401, 'Access token is required.');
        }

        // Find order by order_id
        $order = Order::where('order_id', $orderId)->first();

        if (!$order) {
            abort(404, 'Order not found.');
        }

        // Verify access token
        if (!$order->verifyAccessToken($token)) {
            Log::warning("Invalid invoice access attempt for order {$orderId}");
            abort(401, 'Invalid or expired access token.');
        }

        // Only allow invoice for paid orders or COD orders
        if (!$this->canDownloadInvoice($order)) {
            abort(400, 'Invoice is not available for this order status.');
        }

        return $this->generateAndDownload($order);
    }

    /**
     * Check if invoice can be downloaded for this order.
     *
     * @param Order $order
     * @return bool
     */
    protected function canDownloadInvoice(Order $order): bool
    {
        // Allow invoice for:
        // 1. Paid orders (online payment completed)
        // 2. COD orders that are confirmed/processing/shipped/delivered
        // 3. Any order that's not pending/cancelled

        $allowedPaymentStatuses = [
            'paid',
            'cod',
        ];

        $disallowedStatuses = [
            'cancelled',
        ];

        // Don't allow cancelled orders
        if (in_array($order->status, $disallowedStatuses)) {
            return false;
        }

        // Allow paid or COD orders
        if (in_array($order->payment_status, $allowedPaymentStatuses)) {
            return true;
        }

        // For pending payment, don't allow
        return false;
    }

    /**
     * Generate PDF and return download response.
     *
     * @param Order $order
     * @return BinaryFileResponse
     */
    protected function generateAndDownload(Order $order): BinaryFileResponse
    {
        try {
            $pdfPath = $this->invoiceService->getOrGenerateInvoice($order);

            $invoiceNumber = $this->invoiceService->getInvoiceNumber($order);
            $filename = "{$invoiceNumber}.pdf";

            return response()->download($pdfPath, $filename, [
                'Content-Type' => 'application/pdf',
                'Cache-Control' => 'no-cache, no-store, must-revalidate',
            ]);
        } catch (\Exception $e) {
            Log::error("Failed to generate invoice for order {$order->order_id}: " . $e->getMessage());
            abort(500, 'Failed to generate invoice. Please try again later.');
        }
    }
}
