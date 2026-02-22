@component('mail::message')
# Order Confirmation

Thank you for your order, **{{ $customerName }}**!

We've received your order and are currently processing it. You'll receive another email when your items have shipped.

**Order Number:** #{{ $order->order_number }}
**Date:** {{ $order->created_at->format('F j, Y') }}

@component('mail::table')
| Item | Qty | Price |
| :--- | :---: | :--- |
@foreach($items as $item)
| {{ $item->product_name }} - {{ $item->variant_name }} | {{ $item->quantity }} | {{ number_format($item->total_price / 100, 2) }} {{ $order->currency }} |
@endforeach
@endcomponent

@component('mail::panel')
**Summary**
Subtotal: {{ number_format($order->subtotal / 100, 2) }} {{ $order->currency }}
Tax: {{ number_format($order->tax / 100, 2) }} {{ $order->currency }}
Shipping: {{ number_format($order->shipping / 100, 2) }} {{ $order->currency }}
Discount: -{{ number_format($order->discount / 100, 2) }} {{ $order->currency }}
**Total: {{ number_format($order->total / 100, 2) }} {{ $order->currency }}**
@endcomponent

@if($order->shippingAddress)
**Shipping Address:**
{{ $order->shippingAddress->name }}
{{ $order->shippingAddress->address_line_1 }}
{{ $order->shippingAddress->address_line_2 ? $order->shippingAddress->address_line_2 . ',' : '' }}
{{ $order->shippingAddress->city }}, {{ $order->shippingAddress->state }} {{ $order->shippingAddress->postal_code }}
{{ $order->shippingAddress->country }}
@endif

@component('mail::button', ['url' => config('app.url') . '/orders/' . $order->order_number])
View Order Details
@endcomponent

Thanks,<br>
{{ config('app.name') }}
@endcomponent
