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
            box-shadow: 0 2px 10px rgba(0,0,0,0.1);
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
            <div class="logo">Wafer<span>Kings</span></div>
            <div class="success-badge">✓ Order Confirmed</div>
            <div class="order-id"><?php echo e($order->order_id); ?></div>
            <p>Thank you for your order, <?php echo e($order->shipping_name); ?>!</p>
        </div>

        <div class="section">
            <div class="section-title">Order Items</div>
            <?php $__currentLoopData = $order->items; $__env->addLoop($__currentLoopData); foreach($__currentLoopData as $item): $__env->incrementLoopIndices(); $loop = $__env->getLastLoop(); ?>
            <div class="item">
                <div>
                    <div class="item-name"><?php echo e($item->product_name); ?></div>
                    <div class="item-qty">Qty: <?php echo e($item->quantity); ?> × ₹<?php echo e(number_format($item->price, 2)); ?></div>
                </div>
                <div>₹<?php echo e(number_format($item->total, 2)); ?></div>
            </div>
            <?php endforeach; $__env->popLoop(); $loop = $__env->getLastLoop(); ?>
            
            <div class="totals">
                <div class="total-row">
                    <span>Subtotal</span>
                    <span>₹<?php echo e(number_format($order->subtotal, 2)); ?></span>
                </div>
                <div class="total-row">
                    <span>GST</span>
                    <span>₹<?php echo e(number_format($order->gst_amount, 2)); ?></span>
                </div>
                <div class="total-row">
                    <span>Shipping</span>
                    <span><?php echo e($order->shipping_amount > 0 ? '₹' . number_format($order->shipping_amount, 2) : 'FREE'); ?></span>
                </div>
                <div class="total-row grand-total">
                    <span>Total</span>
                    <span>₹<?php echo e(number_format($order->total, 2)); ?></span>
                </div>
            </div>
        </div>

        <div class="section">
            <div class="section-title">Shipping Address</div>
            <div class="address">
                <strong><?php echo e($order->shipping_name); ?></strong><br>
                <?php echo e($order->shipping_address_line1); ?><br>
                <?php if($order->shipping_address_line2): ?>
                    <?php echo e($order->shipping_address_line2); ?><br>
                <?php endif; ?>
                <?php echo e($order->shipping_city); ?>, <?php echo e($order->shipping_state); ?> - <?php echo e($order->shipping_pincode); ?><br>
                <?php echo e($order->shipping_country); ?><br>
                <br>
                📞 <?php echo e($order->shipping_phone); ?><br>
                ✉️ <?php echo e($order->shipping_email); ?>

            </div>
        </div>

        <div class="section">
            <div class="section-title">Payment Information</div>
            <p><strong>Method:</strong> Razorpay</p>
            <p><strong>Status:</strong> <span style="color: #10b981;">Paid</span></p>
            <p><strong>Transaction ID:</strong> <?php echo e($order->razorpay_payment_id); ?></p>
        </div>

        <div style="text-align: center;">
            <a href="<?php echo e(config('app.frontend_url')); ?>/orders/<?php echo e($order->order_id); ?>" class="cta-button">
                Track Your Order
            </a>
        </div>

        <div class="footer">
            <p>If you have any questions, please contact us at<br>
            <a href="mailto:support@waferkings.com">support@waferkings.com</a></p>
            <p>© <?php echo e(date('Y')); ?> WaferKings. All rights reserved.</p>
        </div>
    </div>
</body>
</html>
<?php /**PATH V:\pers\Freelance\WaferKings\WK_v2\backend\resources\views/emails/order-confirmation.blade.php ENDPATH**/ ?>