<?php

namespace App\Mail;

use App\Models\RefundRequest;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class ReturnRejectedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public RefundRequest $refundRequest
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Return Request #{$this->refundRequest->id} Update",
            replyTo: [
                new Address('support@supplepro.com', 'SupplePro Support'),
            ],
        );
    }

    public function content(): Content
    {
        return new Content(
            markdown: 'emails.returns.rejected',
            with: [
                'refundRequest' => $this->refundRequest->load('order'),
                'customerName' => $this->refundRequest->order->user->name ?? 'Valued Customer',
                'rejectionReason' => $this->refundRequest->admin_notes,
            ],
        );
    }

    public function attachments(): array
    {
        return [];
    }
}
