<?php

namespace App\Mail;

use App\Models\ReturnRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class ReturnRejectedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public ReturnRequest $return
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Return Request #{$this->return->return_number} Update",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.returns.rejected',
            with: [
                'return' => $this->return->load(['items.orderItem.product', 'order']),
                'customerName' => $this->return->order->shipping_name,
                'rejectionReason' => $this->return->rejection_reason,
            ],
        );
    }
}
