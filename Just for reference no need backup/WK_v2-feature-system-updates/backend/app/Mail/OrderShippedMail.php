<?php

namespace App\Mail;

use App\Models\Order;
use App\Models\Shipment;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Mail\Mailable;
use Illuminate\Mail\Mailables\Content;
use Illuminate\Mail\Mailables\Envelope;
use Illuminate\Queue\SerializesModels;

class OrderShippedMail extends Mailable implements ShouldQueue
{
    use Queueable, SerializesModels;

    public function __construct(
        public Order $order,
        public Shipment $shipment
    ) {}

    public function envelope(): Envelope
    {
        return new Envelope(
            subject: "Your Order #{$this->order->order_id} Has Been Shipped! 📦",
        );
    }

    public function content(): Content
    {
        return new Content(
            view: 'emails.orders.shipped',
            with: [
                'order' => $this->order->load('items.product'),
                'shipment' => $this->shipment,
                'customerName' => $this->order->shipping_name,
                'trackingUrl' => $this->shipment->tracking_url,
                'awb' => $this->shipment->awb_number,
                'estimatedDelivery' => $this->shipment->delivery_eta,
            ],
        );
    }
}
