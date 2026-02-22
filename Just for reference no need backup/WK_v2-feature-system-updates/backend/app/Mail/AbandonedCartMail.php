<?php

namespace App\Mail;

use App\Models\Cart;
use App\Models\CartRecoveryToken;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class AbandonedCartMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public Cart $cart;
    public CartRecoveryToken $recoveryToken;
    public string $template;
    public ?float $discountAmount;

    /**
     * Create a new message instance.
     */
    public function __construct(Cart $cart, CartRecoveryToken $recoveryToken, string $template)
    {
        $this->cart = $cart->load(['items.product']);
        $this->recoveryToken = $recoveryToken;
        $this->template = $template;
        $this->discountAmount = $recoveryToken->discount_amount;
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
            subject: $subjects[$this->template] ?? 'Complete your order at WaferKings',
        );
    }

    /**
     * Get the message content definition.
     */
    public function content(): Content
    {
        return new Content(
            view: "emails.cart.{$this->template}",
            with: [
                'cart' => $this->cart,
                'items' => $this->cart->items,
                'subtotal' => $this->cart->subtotal,
                'total' => $this->cart->total,
                'recoveryUrl' => $this->getRecoveryUrl(),
                'discountAmount' => $this->discountAmount,
                'discountCode' => $this->recoveryToken->discount_code,
                'customerName' => $this->cart->user?->name ?? 'Valued Customer',
            ],
        );
    }

    /**
     * Get the recovery URL
     */
    private function getRecoveryUrl(): string
    {
        // Generate the raw token (before hashing) for the URL
        // Note: In production, store raw token temporarily or use different approach
        $token = $this->recoveryToken->token;
        return config('app.frontend_url') . "/cart/recover/{$token}";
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
