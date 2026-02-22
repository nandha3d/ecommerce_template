<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Order Status Update</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f7f7f7;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
            <td style="background-color: #1e40af; padding: 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px;">WaferKings</h1>
            </td>
        </tr>

        <!-- Main Content -->
        <tr>
            <td style="padding: 30px;">
                @php
                    $statusConfig = [
                        'pending' => ['icon' => '⏳', 'color' => '#f59e0b', 'bg' => '#fef3c7', 'title' => 'Order Pending'],
                        'confirmed' => ['icon' => '✅', 'color' => '#10b981', 'bg' => '#d1fae5', 'title' => 'Order Confirmed'],
                        'processing' => ['icon' => '⚙️', 'color' => '#3b82f6', 'bg' => '#dbeafe', 'title' => 'Order Processing'],
                        'packed' => ['icon' => '📦', 'color' => '#8b5cf6', 'bg' => '#ede9fe', 'title' => 'Order Packed'],
                        'shipped' => ['icon' => '🚚', 'color' => '#3b82f6', 'bg' => '#dbeafe', 'title' => 'Order Shipped'],
                        'delivered' => ['icon' => '🎉', 'color' => '#10b981', 'bg' => '#d1fae5', 'title' => 'Order Delivered'],
                        'cancelled' => ['icon' => '❌', 'color' => '#ef4444', 'bg' => '#fee2e2', 'title' => 'Order Cancelled'],
                        'refunded' => ['icon' => '💰', 'color' => '#6b7280', 'bg' => '#f3f4f6', 'title' => 'Order Refunded'],
                    ];
                    $config = $statusConfig[$order->status] ?? ['icon' => '📋', 'color' => '#6b7280', 'bg' => '#f3f4f6', 'title' => 'Order Update'];
                @endphp

                <!-- Status Icon -->
                <div style="text-align: center; padding: 20px 0;">
                    <div style="width: 80px; height: 80px; background-color: {{ $config['bg'] }}; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center; margin: 0 auto;">
                        <span style="font-size: 40px;">{{ $config['icon'] }}</span>
                    </div>
                </div>

                <h2 style="color: {{ $config['color'] }}; text-align: center; margin: 0 0 20px;">{{ $config['title'] }}</h2>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 15px;">
                    Hi {{ $order->user->name }},
                </p>

                @switch($order->status)
                    @case('confirmed')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Great news! Your order has been confirmed and we're getting it ready for you. You'll receive another update once it's shipped.
                        </p>
                        @break
                    
                    @case('processing')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Your order is now being processed by our team. We're carefully preparing your items and will have them packed soon!
                        </p>
                        @break
                    
                    @case('packed')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Your order has been packed and is ready for pickup by our shipping partner. You'll receive tracking details shortly!
                        </p>
                        @break
                    
                    @case('delivered')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            🎉 Your order has been delivered! We hope you love your purchase. If you have any questions, we're here to help.
                        </p>
                        @break
                    
                    @case('cancelled')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Your order has been cancelled. If you didn't request this cancellation or have any questions, please contact our support team.
                        </p>
                        @break
                    
                    @case('refunded')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Your refund has been processed and should appear in your account within 5-7 business days, depending on your payment method.
                        </p>
                        @break
                    
                    @default
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            There's an update on your order. See the details below.
                        </p>
                @endswitch

                <!-- Order Details Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                                        <span style="color: #6b7280; font-size: 14px;">Order Number</span><br>
                                        <span style="color: #1f2937; font-size: 16px; font-weight: 600;">#{{ $order->order_number }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                                        <span style="color: #6b7280; font-size: 14px;">Status</span><br>
                                        <span style="color: {{ $config['color'] }}; font-size: 16px; font-weight: 600;">{{ ucfirst($order->status) }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                                        <span style="color: #6b7280; font-size: 14px;">Order Date</span><br>
                                        <span style="color: #1f2937; font-size: 16px;">{{ $order->created_at->format('M d, Y h:i A') }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <span style="color: #6b7280; font-size: 14px;">Total Amount</span><br>
                                        <span style="color: #1f2937; font-size: 18px; font-weight: 700;">₹{{ number_format($order->total, 2) }}</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Order Items -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">🛍️ Order Items</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 25px;">
                    @foreach($order->items as $item)
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                        <td style="padding: 15px;">
                            <p style="margin: 0 0 5px; color: #1f2937; font-weight: 600;">{{ $item->product->name ?? 'Product' }}</p>
                            <p style="margin: 0; color: #6b7280; font-size: 14px;">Qty: {{ $item->quantity }} × ₹{{ number_format($item->price, 2) }}</p>
                        </td>
                        <td style="padding: 15px; text-align: right;">
                            <span style="color: #1f2937; font-weight: 600;">₹{{ number_format($item->price * $item->quantity, 2) }}</span>
                        </td>
                    </tr>
                    @endforeach
                    <tr style="background-color: #f9fafb;">
                        <td style="padding: 15px;">
                            <span style="color: #1f2937; font-weight: 700;">Total</span>
                        </td>
                        <td style="padding: 15px; text-align: right;">
                            <span style="color: #1e40af; font-weight: 700; font-size: 18px;">₹{{ number_format($order->total, 2) }}</span>
                        </td>
                    </tr>
                </table>

                @if($order->status === 'cancelled')
                <!-- Cancellation Info -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef2f2; border-left: 4px solid #ef4444; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 15px 20px;">
                            <p style="margin: 0 0 5px; color: #991b1b; font-weight: 600; font-size: 14px;">Cancellation Note:</p>
                            <p style="margin: 0; color: #7f1d1d; font-size: 14px; line-height: 1.5;">
                                {{ $order->cancellation_reason ?? 'No specific reason provided.' }}
                            </p>
                            <p style="margin: 10px 0 0; color: #7f1d1d; font-size: 14px;">
                                If you paid online, your refund will be processed within 5-7 business days.
                            </p>
                        </td>
                    </tr>
                </table>
                @endif

                @if($order->status === 'refunded')
                <!-- Refund Info -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0fdf4; border-left: 4px solid #10b981; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 15px 20px;">
                            <p style="margin: 0 0 5px; color: #047857; font-weight: 600; font-size: 14px;">Refund Details:</p>
                            <p style="margin: 0; color: #065f46; font-size: 14px; line-height: 1.5;">
                                Amount: <strong>₹{{ number_format($order->refund_amount ?? $order->total, 2) }}</strong><br>
                                Your refund will be credited to your original payment method within 5-7 business days.
                            </p>
                        </td>
                    </tr>
                </table>
                @endif

                <!-- CTA Button -->
                <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                        <td style="text-align: center; padding: 20px 0;">
                            <a href="{{ config('app.frontend_url') }}/orders/{{ $order->id }}" 
                               style="display: inline-block; background-color: #1e40af; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-weight: 600; font-size: 16px;">
                                View Order Details
                            </a>
                        </td>
                    </tr>
                </table>

                @if($order->status === 'delivered')
                <!-- Review Request -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-radius: 8px; margin-top: 15px;">
                    <tr>
                        <td style="padding: 20px; text-align: center;">
                            <p style="margin: 0 0 15px; color: #92400e; font-size: 16px; font-weight: 600;">
                                ⭐ Share Your Experience!
                            </p>
                            <p style="margin: 0 0 15px; color: #78350f; font-size: 14px;">
                                Your feedback helps us improve and helps other customers make informed decisions.
                            </p>
                            <a href="{{ config('app.frontend_url') }}/orders/{{ $order->id }}#review" 
                               style="display: inline-block; background-color: #d97706; color: #ffffff; text-decoration: none; padding: 10px 25px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                                Write a Review
                            </a>
                        </td>
                    </tr>
                </table>
                @endif

                @if($order->status === 'cancelled')
                <!-- Shop Again -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border-radius: 8px; margin-top: 15px;">
                    <tr>
                        <td style="padding: 20px; text-align: center;">
                            <p style="margin: 0 0 15px; color: #1e40af; font-size: 16px; font-weight: 600;">
                                🛒 Ready to shop again?
                            </p>
                            <p style="margin: 0 0 15px; color: #3730a3; font-size: 14px;">
                                Check out our latest products and deals!
                            </p>
                            <a href="{{ config('app.frontend_url') }}/products" 
                               style="display: inline-block; background-color: #1e40af; color: #ffffff; text-decoration: none; padding: 10px 25px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                                Browse Products
                            </a>
                        </td>
                    </tr>
                </table>
                @endif
            </td>
        </tr>

        <!-- Footer -->
        <tr>
            <td style="background-color: #f3f4f6; padding: 30px; text-align: center;">
                <p style="color: #6b7280; font-size: 14px; margin: 0 0 10px;">
                    Need help? Contact us at <a href="mailto:support@waferkings.com" style="color: #1e40af; text-decoration: none;">support@waferkings.com</a>
                </p>
                <p style="color: #9ca3af; font-size: 12px; margin: 0;">
                    © {{ date('Y') }} WaferKings. All rights reserved.
                </p>
            </td>
        </tr>
    </table>
</body>
</html>
