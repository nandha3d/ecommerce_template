<?php

namespace App\Services;

use App\Models\Order;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Facades\Log;

class InvoiceService
{
    /**
     * Get or generate invoice PDF for an order.
     * Uses caching - generates once, serves existing file on subsequent requests.
     *
     * @param Order $order
     * @return string Path to the PDF file
     */
    public function getOrGenerateInvoice(Order $order): string
    {
        $filename = "invoices/{$order->order_id}.pdf";

        // Check if invoice already exists
        if (Storage::disk('local')->exists($filename)) {
            return Storage::disk('local')->path($filename);
        }

        // Generate new invoice
        return $this->generateInvoice($order);
    }

    /**
     * Force regenerate invoice PDF (useful if order details changed).
     *
     * @param Order $order
     * @return string Path to the PDF file
     */
    public function regenerateInvoice(Order $order): string
    {
        $filename = "invoices/{$order->order_id}.pdf";

        // Delete existing if present
        if (Storage::disk('local')->exists($filename)) {
            Storage::disk('local')->delete($filename);
        }

        return $this->generateInvoice($order);
    }

    /**
     * Generate and save invoice PDF.
     *
     * @param Order $order
     * @return string Path to the PDF file
     */
    protected function generateInvoice(Order $order): string
    {
        // Ensure order has items loaded
        $order->load('items.product');

        $data = $this->prepareInvoiceData($order);

        try {
            $pdf = Pdf::loadView('invoices.invoice', $data);

            // Configure PDF options
            $pdf->setPaper('a4', 'portrait');
            $pdf->setOption('isRemoteEnabled', true);
            $pdf->setOption('isHtml5ParserEnabled', true);

            $filename = "invoices/{$order->order_id}.pdf";

            // Ensure directory exists
            Storage::disk('local')->makeDirectory('invoices');

            // Save PDF
            Storage::disk('local')->put($filename, $pdf->output());

            Log::info("Invoice generated for order {$order->order_id}");

            return Storage::disk('local')->path($filename);
        } catch (\Exception $e) {
            Log::error("Failed to generate invoice for order {$order->order_id}: " . $e->getMessage());
            throw $e;
        }
    }

    /**
     * Prepare data for invoice template.
     *
     * @param Order $order
     * @return array
     */
    protected function prepareInvoiceData(Order $order): array
    {
        return [
            'order' => $order,
            'invoiceNumber' => $this->getInvoiceNumber($order),
            'invoiceDate' => $order->created_at->format('d M Y'),
            'company' => [
                'name' => config('app.name', 'Wafer King'),
                'address_line1' => 'Coimbatore, Tamil Nadu',
                'address_line2' => 'India - 641001',
                'email' => config('mail.from.address', 'support@waferking.com'),
                'phone' => '+91 98765 43210',
                'fssai' => 'FSSAI: 12345678901234', // Update with real FSSAI
                'gstin' => '', // Add GSTIN if applicable
            ],
            'customer' => [
                'name' => $order->shipping_name,
                'email' => $order->shipping_email,
                'phone' => $order->shipping_phone,
                'address' => $this->formatAddress($order),
            ],
            'items' => $order->items->map(function ($item) {
                return [
                    'name' => $item->product_name,
                    'quantity' => $item->quantity,
                    'unit_price' => $item->price,
                    'gst_rate' => $item->gst_rate ?? 5,
                    'gst_amount' => round($item->price * $item->quantity * (($item->gst_rate ?? 5) / 100), 2),
                    'total' => round($item->price * $item->quantity, 2),
                    'total_with_gst' => round($item->price * $item->quantity * (1 + (($item->gst_rate ?? 5) / 100)), 2),
                ];
            }),
            'subtotal' => $order->subtotal,
            'gst_amount' => $order->gst_amount,
            'shipping_amount' => $order->shipping_amount,
            'discount_amount' => $order->discount_amount ?? 0,
            'total' => $order->total,
            'payment_status' => $order->payment_status,
            'payment_method' => $order->payment_method,
        ];
    }

    /**
     * Get invoice number for an order.
     *
     * @param Order $order
     * @return string
     */
    public function getInvoiceNumber(Order $order): string
    {
        return 'INV-' . $order->order_id;
    }

    /**
     * Format shipping address as a string.
     *
     * @param Order $order
     * @return string
     */
    protected function formatAddress(Order $order): string
    {
        $parts = array_filter([
            $order->shipping_address_line1,
            $order->shipping_address_line2,
            $order->shipping_city,
            $order->shipping_state,
            $order->shipping_pincode,
        ]);

        return implode(', ', $parts);
    }

    /**
     * Delete invoice file for an order.
     *
     * @param Order $order
     * @return bool
     */
    public function deleteInvoice(Order $order): bool
    {
        $filename = "invoices/{$order->order_id}.pdf";

        if (Storage::disk('local')->exists($filename)) {
            return Storage::disk('local')->delete($filename);
        }

        return false;
    }
}
