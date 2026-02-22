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

class OrderStatusMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $status
    ) {}

    public function envelope(): Envelope
    {
        $subjects = [
            'confirmed' => "Order #{$this->order->order_number} Confirmed ✓",
            'processing' => "Your order is being prepared",
            'shipped' => "Your order has been shipped! 📦",
            'delivered' => "Your order has been delivered ✅",
            'cancelled' => "Order #{$this->order->order_number} Cancelled",
            'refunded' => "Refund processed for Order #{$this->order->order_number}",
        ];

        return new Envelope(
            subject: $subjects[$this->status] ?? "Update on your order #{$this->order->order_number}",
            replyTo: [
                new Address('support@supplepro.com', 'SupplePro Support'),
            ],
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.orders.status',
            with: [
                'order' => $this->order->load('items.product'),
                'status' => $this->status,
                'customerName' => $this->order->shippingAddress?->name ?? $this->order->user->name,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
