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

class PaymentRecoveryMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $recoveryUrl
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Complete Your Order #{$this->order->order_number} - SupplePro",
            replyTo: [
                new Address('support@supplepro.com', 'SupplePro Support'),
            ],
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.payment-recovery',
            with: [
                'order' => $this->order->load('items.product'),
                'recoveryUrl' => $this->recoveryUrl,
                'customerName' => $this->order->shippingAddress?->name ?? $this->order->user->name,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
