<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Return Request Received</title>
</head>
<body style="margin: 0; padding: 0; font-family: 'Segoe UI', Tahoma, Geneva, Verdana, sans-serif; background-color: #f7f7f7;">
    <table width="100%" cellpadding="0" cellspacing="0" style="max-width: 600px; margin: 0 auto; background-color: #ffffff;">
        <!-- Header -->
        <tr>
            <td style="background-color: #1e40af; padding: 30px; text-align: center;">
                <h1 style="color: #ffffff; margin: 0; font-size: 28px;">WaferKings</h1>
            </td>
        </tr>

        <!-- Icon -->
        <tr>
            <td style="padding: 40px 30px 20px; text-align: center;">
                <div style="width: 80px; height: 80px; background-color: #fef3c7; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">
                    <span style="font-size: 40px;">📦</span>
                </div>
            </td>
        </tr>

        <!-- Main Content -->
        <tr>
            <td style="padding: 20px 30px;">
                <h2 style="color: #1e40af; text-align: center; margin: 0 0 20px;">Return Request Received</h2>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 15px;">
                    Hi {{ $returnRequest->order->user->name }},
                </p>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                    We've received your return request and it's being reviewed by our team. You'll receive an update within 24-48 hours.
                </p>

                <!-- Return Details Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                                        <span style="color: #6b7280; font-size: 14px;">Return ID</span><br>
                                        <span style="color: #1f2937; font-size: 16px; font-weight: 600;">#{{ $returnRequest->id }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                                        <span style="color: #6b7280; font-size: 14px;">Order Number</span><br>
                                        <span style="color: #1f2937; font-size: 16px; font-weight: 600;">#{{ $returnRequest->order->order_number }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                                        <span style="color: #6b7280; font-size: 14px;">Reason</span><br>
                                        <span style="color: #1f2937; font-size: 16px;">{{ ucfirst(str_replace('_', ' ', $returnRequest->reason)) }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <span style="color: #6b7280; font-size: 14px;">Submitted On</span><br>
                                        <span style="color: #1f2937; font-size: 16px;">{{ $returnRequest->created_at->format('M d, Y') }}</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Items Being Returned -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">Items Being Returned</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 25px;">
                    @foreach($returnRequest->items as $item)
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                        <td style="padding: 15px;">
                            <p style="margin: 0 0 5px; color: #1f2937; font-weight: 600;">{{ $item->orderItem->product->name ?? 'Product' }}</p>
                            <p style="margin: 0; color: #6b7280; font-size: 14px;">Qty: {{ $item->quantity }}</p>
                        </td>
                        <td style="padding: 15px; text-align: right;">
                            <span style="color: #1f2937; font-weight: 600;">₹{{ number_format($item->refund_amount, 2) }}</span>
                        </td>
                    </tr>
                    @endforeach
                    <tr>
                        <td style="padding: 15px;">
                            <span style="color: #1f2937; font-weight: 700;">Total Refund Amount</span>
                        </td>
                        <td style="padding: 15px; text-align: right;">
                            <span style="color: #1e40af; font-weight: 700; font-size: 18px;">₹{{ number_format($returnRequest->refund_amount, 2) }}</span>
                        </td>
                    </tr>
                </table>

                <!-- What's Next -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">What Happens Next?</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 10px 0;">
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 30px; vertical-align: top;">
                                        <span style="display: inline-block; width: 24px; height: 24px; background-color: #1e40af; color: white; border-radius: 50%; text-align: center; line-height: 24px; font-size: 12px;">1</span>
                                    </td>
                                    <td style="padding-left: 10px;">
                                        <p style="margin: 0; color: #1f2937; font-weight: 600;">Review</p>
                                        <p style="margin: 5px 0 0; color: #6b7280; font-size: 14px;">Our team will review your request within 24-48 hours</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0;">
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 30px; vertical-align: top;">
                                        <span style="display: inline-block; width: 24px; height: 24px; background-color: #d1d5db; color: white; border-radius: 50%; text-align: center; line-height: 24px; font-size: 12px;">2</span>
                                    </td>
                                    <td style="padding-left: 10px;">
                                        <p style="margin: 0; color: #1f2937; font-weight: 600;">Pickup Scheduled</p>
                                        <p style="margin: 5px 0 0; color: #6b7280; font-size: 14px;">If approved, we'll arrange a pickup from your location</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0;">
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 30px; vertical-align: top;">
                                        <span style="display: inline-block; width: 24px; height: 24px; background-color: #d1d5db; color: white; border-radius: 50%; text-align: center; line-height: 24px; font-size: 12px;">3</span>
                                    </td>
                                    <td style="padding-left: 10px;">
                                        <p style="margin: 0; color: #1f2937; font-weight: 600;">Quality Check</p>
                                        <p style="margin: 5px 0 0; color: #6b7280; font-size: 14px;">Once received, we'll inspect the item(s)</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0;">
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 30px; vertical-align: top;">
                                        <span style="display: inline-block; width: 24px; height: 24px; background-color: #d1d5db; color: white; border-radius: 50%; text-align: center; line-height: 24px; font-size: 12px;">4</span>
                                    </td>
                                    <td style="padding-left: 10px;">
                                        <p style="margin: 0; color: #1f2937; font-weight: 600;">Refund Processed</p>
                                        <p style="margin: 5px 0 0; color: #6b7280; font-size: 14px;">Refund will be credited to your original payment method within 5-7 business days</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- CTA Button -->
                <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                        <td style="text-align: center; padding: 20px 0;">
                            <a href="{{ config('app.frontend_url') }}/orders/{{ $returnRequest->order->id }}/returns/{{ $returnRequest->id }}" 
                               style="display: inline-block; background-color: #1e40af; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-weight: 600; font-size: 16px;">
                                Track Return Status
                            </a>
                        </td>
                    </tr>
                </table>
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
