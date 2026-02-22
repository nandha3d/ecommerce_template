<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class ShipmentStatusMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public array $tracking
    ) {}

    public function envelope(): Envelope
    {
        $subjects = [
            'in_transit' => "📦 Your order is on its way!",
            'out_for_delivery' => "📦 Your order is out for delivery!",
            'delivered' => "✅ Your order has been delivered!",
            'rto_initiated' => "⚠️ Delivery issue with your order",
            'failed' => "⚠️ Delivery attempt failed for your order",
        ];

        $status = $this->tracking['status'] ?? 'in_transit';

        return new Envelope(
            subject: $subjects[$status] ?? "Update on your order #{$this->order->order_number}",
            replyTo: [
                new Address('support@supplepro.com', 'SupplePro Support'),
            ],
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.shipments.status-update',
            with: [
                'order' => $this->order,
                'tracking' => $this->tracking,
                'customerName' => $this->order->shippingAddress?->name ?? $this->order->user->name,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
