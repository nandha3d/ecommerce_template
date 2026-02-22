<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Order Confirmation</title>
    <style>
        body {
            font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif;
            line-height: 1.6;
            color: #333;
            max-width: 600px;
            margin: 0 auto;
            padding: 20px;
            background-color: #f5f5f5;
        }

        .container {
            background-color: #ffffff;
            border-radius: 8px;
            padding: 30px;
            box-shadow: 0 2px 10px rgba(0, 0, 0, 0.1);
        }

        .header {
            text-align: center;
            border-bottom: 2px solid #d97706;
            padding-bottom: 20px;
            margin-bottom: 30px;
        }

        .logo {
            font-size: 28px;
            font-weight: bold;
            color: #292524;
        }

        .logo span {
            color: #d97706;
        }

        .success-badge {
            background-color: #10b981;
            color: white;
            padding: 10px 20px;
            border-radius: 25px;
            display: inline-block;
            margin: 15px 0;
            font-weight: 600;
        }

        .order-id {
            font-size: 24px;
            font-weight: bold;
            color: #d97706;
            margin: 10px 0;
        }

        .section {
            margin: 25px 0;
            padding: 20px;
            background-color: #fafafa;
            border-radius: 6px;
        }

        .section-title {
            font-weight: bold;
            color: #292524;
            margin-bottom: 15px;
            font-size: 16px;
            border-bottom: 1px solid #e5e5e5;
            padding-bottom: 10px;
        }

        .item {
            display: flex;
            justify-content: space-between;
            padding: 10px 0;
            border-bottom: 1px solid #eee;
        }

        .item:last-child {
            border-bottom: none;
        }

        .item-name {
            font-weight: 500;
        }

        .item-qty {
            color: #666;
            font-size: 14px;
        }

        .totals {
            margin-top: 20px;
            padding-top: 15px;
            border-top: 2px solid #e5e5e5;
        }

        .total-row {
            display: flex;
            justify-content: space-between;
            padding: 5px 0;
        }

        .total-row.grand-total {
            font-weight: bold;
            font-size: 18px;
            color: #292524;
            border-top: 2px solid #d97706;
            padding-top: 15px;
            margin-top: 10px;
        }

        .address {
            line-height: 1.8;
        }

        .footer {
            text-align: center;
            margin-top: 30px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            color: #666;
            font-size: 14px;
        }

        .footer a {
            color: #d97706;
            text-decoration: none;
        }

        .cta-button {
            display: inline-block;
            background-color: #d97706;
            color: white;
            padding: 12px 30px;
            border-radius: 6px;
            text-decoration: none;
            font-weight: 600;
            margin: 20px 0;
        }
    </style>
</head>

<body>
    <div class="container">
        <div class="header">
            <div class="logo">Wafer<span>King</span></div>
            <div class="success-badge">✓ Order Confirmed</div>
            <div class="order-id">{{ $order->order_id }}</div>
            <p>Thank you for your order, {{ $order->shipping_name }}!</p>
        </div>

        <div class="section">
            <div class="section-title">Order Items</div>
            @foreach($order->items as $item)
                <div class="item">
                    <div>
                        <div class="item-name">{{ $item->product_name }}</div>
                        <div class="item-qty">Qty: {{ $item->quantity }} × ₹{{ number_format($item->price, 2) }}</div>
                    </div>
                    <div>₹{{ number_format($item->total, 2) }}</div>
                </div>
            @endforeach

            <div class="totals">
                <div class="total-row">
                    <span>Subtotal</span>
                    <span>₹{{ number_format($order->subtotal, 2) }}</span>
                </div>
                <div class="total-row">
                    <span>GST</span>
                    <span>₹{{ number_format($order->gst_amount, 2) }}</span>
                </div>
                <div class="total-row">
                    <span>Shipping</span>
                    <span>{{ $order->shipping_amount > 0 ? '₹' . number_format($order->shipping_amount, 2) : 'FREE' }}</span>
                </div>
                <div class="total-row grand-total">
                    <span>Total</span>
                    <span>₹{{ number_format($order->total, 2) }}</span>
                </div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">Shipping Address</div>
            <div class="address">
                <strong>{{ $order->shipping_name }}</strong><br>
                {{ $order->shipping_address_line1 }}<br>
                @if($order->shipping_address_line2)
                    {{ $order->shipping_address_line2 }}<br>
                @endif
                {{ $order->shipping_city }}, {{ $order->shipping_state }} - {{ $order->shipping_pincode }}<br>
                {{ $order->shipping_country }}<br>
                <br>
                📞 {{ $order->shipping_phone }}<br>
                ✉️ {{ $order->shipping_email }}
            </div>
        </div>

        <div class="section">
            <div class="section-title">Payment Information</div>
            <p><strong>Method:</strong> Razorpay</p>
            <p><strong>Status:</strong> <span style="color: #10b981;">Paid</span></p>
            <p><strong>Transaction ID:</strong> {{ $order->razorpay_payment_id }}</p>
        </div>

        <div style="text-align: center;">
            @if($order->user_id === null && isset($trackingToken) && $trackingToken)
                <a href="{{ config('app.frontend_url') }}/track/{{ $order->order_id }}?token={{ $trackingToken }}"
                    class="cta-button">
                    Track Your Order
                </a>
                <a href="{{ config('app.url') }}/api/track/{{ $order->order_id }}/invoice?token={{ $trackingToken }}"
                    class="cta-button" style="background-color: #d97706; margin-left: 10px;">
                    Download Invoice
                </a>
            @else
                <a href="{{ config('app.frontend_url') }}/track/{{ $order->order_id }}" class="cta-button">
                    Track Your Order
                </a>
                <a href="{{ config('app.frontend_url') }}/account/orders" class="cta-button"
                    style="background-color: #d97706; margin-left: 10px;">
                    View Invoice
                </a>
            @endif
        </div>

        <div class="footer">
            <p>If you have any questions, please contact us at<br>
                <a href="mailto:support@waferking.com">support@waferking.com</a>
            </p>
            <p>© {{ date('Y') }} Wafer King. All rights reserved.</p>
        </div>
    </div>
</body>

</html>