<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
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
            'confirmed' => "Order #{$this->order->order_id} Confirmed ✓",
            'processing' => "Your order is being prepared",
            'shipped' => "Your order has been shipped! 📦",
            'delivered' => "Your order has been delivered ✅",
            'cancelled' => "Order #{$this->order->order_id} Cancelled",
        ];

        return new Envelope(
            subject: $subjects[$this->status] ?? "Update on your order #{$this->order->order_id}",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: "emails.orders.{$this->status}",
            with: [
                'order' => $this->order->load('items.product'),
                'customerName' => $this->order->shipping_name,
            ],
        );
    }
}
