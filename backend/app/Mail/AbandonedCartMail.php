<?php

namespace App\Mail;

use App\Models\Cart;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Mail\Mailables\Address;
use Illuminate\Queue\SerializesModels;

class AbandonedCartMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Cart $cart;
    public string $template;
    public ?string $recoveryToken;
    public ?float $discountAmount;

    /**
     * Create a new message instance.
     */
    public function __construct(Cart $cart, string $template = 'first_reminder', ?string $recoveryToken = null, ?float $discountAmount = null)
    {
        $this->cart = $cart->load(['items.product']);
        $this->template = $template;
        $this->recoveryToken = $recoveryToken;
        $this->discountAmount = $discountAmount;
    }

    /**
     * Get the message envelope.
     */
    public function envelope(): Envelope
    {
        $subjects = [
            'first_reminder' => 'You left something behind! 🛒',
            'second_reminder' => 'Your cart is waiting for you',
            'final_offer' => 'Special offer: Complete your order & save!',
        ];

        return new Envelope(
            subject: $subjects[$this->template] ?? 'Complete your order at SupplePro',
            replyTo: [
                new Address('support@supplepro.com', 'SupplePro Support'),
            ],
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            markdown: "emails.cart.{$this->template}",
            with: [
                'cart' => $this->cart,
                'items' => $this->cart->items,
                'recoveryUrl' => $this->getRecoveryUrl(),
                'discountAmount' => $this->discountAmount,
                'customerName' => $this->cart->user?->name ?? 'Valued Customer',
            ],
        );
    }

    /**
     * Get the recovery URL.
     */
    private function getRecoveryUrl(): string
    {
        if ($this->recoveryToken) {
            return config('app.frontend_url') . "/cart/recover/{$this->recoveryToken}";
        }
        return config('app.frontend_url') . '/cart';
    }

    /**
     * Get the attachments for the message.
     *
     * @return array<int, \Illuminate\Mail\Mailables\Attachment>
     */
    public function attachments(): array
    {
        return [];
    }
}
