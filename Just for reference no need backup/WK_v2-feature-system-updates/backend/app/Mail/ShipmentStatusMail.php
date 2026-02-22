<?php

namespace App\Mail;

use App\Models\Order;
use App\Models\Shipment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ShipmentStatusMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public Shipment $shipment,
        public array $tracking
    ) {}

    public function envelope(): Envelope
    {
        $subjects = [
            'out_for_delivery' => "📦 Your order is out for delivery!",
            'delivered' => "✅ Your order has been delivered!",
            'rto_initiated' => "⚠️ Delivery issue with your order",
        ];

        $status = $this->tracking['status'] ?? 'in_transit';
        
        return new Envelope(
            subject: $subjects[$status] ?? "Update on your order #{$this->order->order_id}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.shipments.status-update',
            with: [
                'order' => $this->order,
                'shipment' => $this->shipment,
                'tracking' => $this->tracking,
                'customerName' => $this->order->shipping_name,
            ],
        );
    }
}
