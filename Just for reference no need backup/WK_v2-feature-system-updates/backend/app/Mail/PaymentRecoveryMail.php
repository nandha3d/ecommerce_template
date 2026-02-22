<?php

namespace App\Mail;

use App\Models\Order;
use Illuminate\Bus\Queueable;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class PaymentRecoveryMail extends Mailable
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public string $recoveryUrl
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Complete Your Order #{$this->order->order_id} - WaferKings",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.payment-recovery',
            with: [
                'order' => $this->order,
                'recoveryUrl' => $this->recoveryUrl,
            ],
        );
    }
}
