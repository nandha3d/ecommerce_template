<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use App\Models\Order;
use App\Services\InvoiceService;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Auth;

class InvoiceController extends Controller
{
    protected InvoiceService $invoiceService;

    public function __construct(InvoiceService $invoiceService)
    {
        $this->invoiceService = $invoiceService;
    }

    /**
     * Download invoice for an order
     */
    public function download(Order $order)
    {
        // Basic auth check: either order belongs to user or it's an admin (handled by middleware usually, but let's be safe)
        if ($order->user_id !== Auth::id() && !Auth::user()->hasRole('admin')) {
            return response()->json(['error' => 'Unauthorized'], 403);
        }

        return $this->invoiceService->downloadInvoice($order);
    }

    /**
     * Admin only: Trigger invoice generation (e.g. for batch processing)
     */
    public function generate(Order $order)
    {
        $path = $this->invoiceService->generateInvoice($order);
        
        if ($path) {
            return response()->json(['message' => 'Invoice generated successfully', 'path' => $path]);
        }
        
        return response()->json(['error' => 'Failed to generate invoice'], 500);
    }
}
