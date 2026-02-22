<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Complete Your Order</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="text-align: center; margin-bottom: 30px;">
        <h1 style="color: #16a34a; margin: 0;">WaferKings</h1>
        <p style="color: #666; margin: 5px 0;">Premium Quality Wafers</p>
    </div>

    <div style="background: #fef3c7; border: 1px solid #f59e0b; border-radius: 8px; padding: 20px; margin-bottom: 20px;">
        <h2 style="color: #92400e; margin: 0 0 10px 0;">⚠️ Your Payment Didn't Go Through</h2>
        <p style="margin: 0; color: #78350f;">Don't worry! Your cart items are still saved and waiting for you.</p>
    </div>

    <p>Hi {{ $order->shipping_name }},</p>

    <p>We noticed that your payment for order <strong>#{{ $order->order_id }}</strong> couldn't be completed. This can happen due to various reasons like network issues or temporary bank problems.</p>

    <div style="background: #f9fafb; border-radius: 8px; padding: 20px; margin: 20px 0;">
        <h3 style="margin: 0 0 15px 0;">Order Summary</h3>
        <table style="width: 100%; border-collapse: collapse;">
            <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">Order ID:</td>
                <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;"><strong>{{ $order->order_id }}</strong></td>
            </tr>
            <tr>
                <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">Total Amount:</td>
                <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb; text-align: right;"><strong>₹{{ number_format($order->total, 2) }}</strong></td>
            </tr>
            <tr>
                <td style="padding: 8px 0;">Items:</td>
                <td style="padding: 8px 0; text-align: right;">{{ $order->items->count() }} items</td>
            </tr>
        </table>
    </div>

    <div style="text-align: center; margin: 30px 0;">
        <a href="{{ $recoveryUrl }}" style="display: inline-block; background: #16a34a; color: white; text-decoration: none; padding: 15px 40px; border-radius: 8px; font-weight: bold; font-size: 16px;">
            Complete Your Order →
        </a>
    </div>

    <p style="color: #666; font-size: 14px;">
        This link will take you directly to checkout with your items ready. The link is valid for 7 days.
    </p>

    <div style="margin-top: 30px; padding-top: 20px; border-top: 1px solid #e5e7eb;">
        <p style="color: #666; font-size: 14px; margin: 0;">
            If you've already completed this order or no longer wish to proceed, please ignore this email.
        </p>
        <p style="color: #666; font-size: 14px; margin: 10px 0 0 0;">
            Need help? Contact us at <a href="mailto:support@waferkings.com" style="color: #16a34a;">support@waferkings.com</a>
        </p>
    </div>

    <div style="margin-top: 30px; text-align: center; color: #9ca3af; font-size: 12px;">
        <p>© {{ date('Y') }} WaferKings. All rights reserved.</p>
    </div>
</body>
</html>
