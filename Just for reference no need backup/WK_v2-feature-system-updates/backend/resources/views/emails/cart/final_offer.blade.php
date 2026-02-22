<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Special Offer Just For You!</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="text-align: center; padding: 20px 0; border-bottom: 2px solid #f59e0b;">
        <h1 style="color: #f59e0b; margin: 0;">WaferKings</h1>
    </div>
    
    <div style="padding: 30px 0;">
        <h2 style="color: #333;">{{ $customerName }}, we miss you! 💛</h2>
        
        <p>Your cart has been waiting patiently, and we want to make it extra special for you to come back...</p>
        
        @if($discountAmount)
        <div style="background: linear-gradient(135deg, #f59e0b 0%, #d97706 100%); border-radius: 12px; padding: 25px; margin: 25px 0; text-align: center; color: white;">
            <p style="margin: 0 0 10px 0; font-size: 14px; text-transform: uppercase; letter-spacing: 1px;">Exclusive Offer</p>
            <h2 style="margin: 0; font-size: 32px;">₹{{ number_format($discountAmount, 0) }} OFF</h2>
            <p style="margin: 10px 0 0 0; font-size: 14px;">Use code: <strong style="background: white; color: #f59e0b; padding: 5px 10px; border-radius: 4px;">{{ $discountCode }}</strong></p>
        </div>
        @endif
        
        <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #333;">Your Cart Items</h3>
            
            @foreach($items as $item)
            <div style="display: flex; justify-content: space-between; padding: 10px 0; border-bottom: 1px solid #eee;">
                <div>
                    <strong>{{ $item->product->name ?? 'Product' }}</strong>
                    <br>
                    <small style="color: #666;">Qty: {{ $item->quantity }}</small>
                </div>
                <div style="text-align: right;">
                    <strong>₹{{ number_format($item->line_total, 2) }}</strong>
                </div>
            </div>
            @endforeach
            
            <div style="padding-top: 15px; border-top: 2px solid #ddd; margin-top: 10px;">
                <div style="display: flex; justify-content: space-between;">
                    <span>Subtotal:</span>
                    <span>₹{{ number_format($subtotal, 2) }}</span>
                </div>
                @if($discountAmount)
                <div style="display: flex; justify-content: space-between; color: #22c55e;">
                    <span>Your Discount:</span>
                    <span>-₹{{ number_format($discountAmount, 2) }}</span>
                </div>
                <div style="display: flex; justify-content: space-between; font-size: 20px; font-weight: bold; padding-top: 10px;">
                    <span>You Pay:</span>
                    <span>₹{{ number_format(max(0, $total - $discountAmount), 2) }}</span>
                </div>
                @else
                <div style="display: flex; justify-content: space-between; font-size: 20px; font-weight: bold; padding-top: 10px;">
                    <span>Total:</span>
                    <span>₹{{ number_format($total, 2) }}</span>
                </div>
                @endif
            </div>
        </div>
        
        <div style="text-align: center; padding: 25px 0;">
            <a href="{{ $recoveryUrl }}" style="display: inline-block; background: #22c55e; color: white; padding: 18px 40px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 18px; box-shadow: 0 4px 6px rgba(34, 197, 94, 0.3);">
                🛒 Claim My Discount
            </a>
        </div>
        
        <div style="background: #fef3c7; border-radius: 8px; padding: 15px; margin: 20px 0; text-align: center;">
            <p style="margin: 0; color: #92400e;">
                ⏰ <strong>Hurry!</strong> This offer expires in 24 hours.
            </p>
        </div>
        
        <p style="color: #666; font-size: 14px; text-align: center;">
            This is our final reminder. We hope to see you back soon!
        </p>
    </div>
    
    <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center; color: #666; font-size: 12px;">
        <p>Questions? Reach out at support@waferking.com</p>
        <p>© {{ date('Y') }} WaferKings. All rights reserved.</p>
        <p style="font-size: 10px; color: #999;">
            If you'd prefer not to receive these emails, <a href="#" style="color: #999;">unsubscribe here</a>.
        </p>
    </div>
</body>
</html>
