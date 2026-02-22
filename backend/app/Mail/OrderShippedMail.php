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

class OrderShippedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public ?string $trackingNumber = null,
        public ?string $trackingUrl = null,
        public ?string $carrier = null,
        public ?string $estimatedDelivery = null
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Your Order #{$this->order->order_number} Has Been Shipped! 📦",
            replyTo: [
                new Address('support@supplepro.com', 'SupplePro Support'),
            ],
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.orders.shipped',
            with: [
                'order' => $this->order->load('items.product'),
                'customerName' => $this->order->shippingAddress?->name ?? $this->order->user->name,
                'trackingNumber' => $this->trackingNumber,
                'trackingUrl' => $this->trackingUrl,
                'carrier' => $this->carrier,
                'estimatedDelivery' => $this->estimatedDelivery,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
