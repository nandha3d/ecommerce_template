<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Your cart is waiting</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="text-align: center; padding: 20px 0; border-bottom: 2px solid #f59e0b;">
        <h1 style="color: #f59e0b; margin: 0;">WaferKings</h1>
    </div>
    
    <div style="padding: 30px 0;">
        <h2 style="color: #333;">Hey {{ $customerName }}! 👋</h2>
        
        <p>Just a friendly reminder - your cart is still here waiting for you!</p>
        
        <p>We know life gets busy, but these tasty treats won't wait forever. Here's what you picked:</p>
        
        <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #333;">Your Saved Items</h3>
            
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
            
            <div style="padding-top: 15px; text-align: right;">
                <strong style="font-size: 18px;">Total: ₹{{ number_format($total, 2) }}</strong>
            </div>
        </div>
        
        <div style="background: #fff3cd; border-radius: 8px; padding: 15px; margin: 20px 0;">
            <p style="margin: 0; color: #856404;">
                ⚠️ <strong>Heads up!</strong> Some items may sell out soon. Secure yours before they're gone!
            </p>
        </div>
        
        <div style="text-align: center; padding: 20px 0;">
            <a href="{{ $recoveryUrl }}" style="display: inline-block; background: #f59e0b; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                Return to My Cart
            </a>
        </div>
        
        <p style="color: #666; font-size: 14px;">
            One click and you're back where you left off!
        </p>
    </div>
    
    <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center; color: #666; font-size: 12px;">
        <p>Need help? We're here for you at support@waferking.com</p>
        <p>© {{ date('Y') }} WaferKings. All rights reserved.</p>
    </div>
</body>
</html>
