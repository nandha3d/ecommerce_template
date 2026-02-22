<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>You left something behind!</title>
</head>
<body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
    <div style="text-align: center; padding: 20px 0; border-bottom: 2px solid #f59e0b;">
        <h1 style="color: #f59e0b; margin: 0;">WaferKings</h1>
    </div>
    
    <div style="padding: 30px 0;">
        <h2 style="color: #333;">Hi {{ $customerName }},</h2>
        
        <p>We noticed you left some delicious items in your cart! 🛒</p>
        
        <p>Don't worry, we've saved them for you. Here's what's waiting:</p>
        
        <div style="background: #f8f9fa; border-radius: 8px; padding: 20px; margin: 20px 0;">
            <h3 style="margin-top: 0; color: #333;">Your Cart</h3>
            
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
        
        <div style="text-align: center; padding: 20px 0;">
            <a href="{{ $recoveryUrl }}" style="display: inline-block; background: #f59e0b; color: white; padding: 15px 30px; text-decoration: none; border-radius: 8px; font-weight: bold; font-size: 16px;">
                Complete My Order
            </a>
        </div>
        
        <p style="color: #666; font-size: 14px;">
            This link will take you directly to your cart with all items ready to checkout.
        </p>
    </div>
    
    <div style="border-top: 1px solid #eee; padding-top: 20px; text-align: center; color: #666; font-size: 12px;">
        <p>Questions? Contact us at support@waferking.com</p>
        <p>© {{ date('Y') }} WaferKings. All rights reserved.</p>
    </div>
</body>
</html>
