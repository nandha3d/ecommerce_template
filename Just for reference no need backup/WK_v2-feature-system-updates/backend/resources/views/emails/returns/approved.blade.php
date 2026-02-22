<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Return Request Approved</title>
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
                <div style="width: 80px; height: 80px; background-color: #d1fae5; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">
                    <span style="font-size: 40px;">✅</span>
                </div>
            </td>
        </tr>

        <!-- Main Content -->
        <tr>
            <td style="padding: 20px 30px;">
                <h2 style="color: #059669; text-align: center; margin: 0 0 20px;">Return Request Approved!</h2>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 15px;">
                    Hi {{ $returnRequest->order->user->name }},
                </p>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                    Great news! Your return request has been approved. Please follow the instructions below to complete your return.
                </p>

                <!-- Approval Details Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ecfdf5; border: 1px solid #10b981; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #a7f3d0;">
                                        <span style="color: #047857; font-size: 14px;">Return ID</span><br>
                                        <span style="color: #065f46; font-size: 16px; font-weight: 600;">#{{ $returnRequest->id }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #a7f3d0;">
                                        <span style="color: #047857; font-size: 14px;">Order Number</span><br>
                                        <span style="color: #065f46; font-size: 16px; font-weight: 600;">#{{ $returnRequest->order->order_number }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <span style="color: #047857; font-size: 14px;">Expected Refund</span><br>
                                        <span style="color: #065f46; font-size: 20px; font-weight: 700;">₹{{ number_format($returnRequest->refund_amount, 2) }}</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                @if($returnRequest->admin_notes)
                <!-- Admin Notes -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0f9ff; border-left: 4px solid #0284c7; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 15px 20px;">
                            <p style="margin: 0 0 5px; color: #0369a1; font-weight: 600; font-size: 14px;">Note from our team:</p>
                            <p style="margin: 0; color: #0c4a6e; font-size: 14px; line-height: 1.5;">{{ $returnRequest->admin_notes }}</p>
                        </td>
                    </tr>
                </table>
                @endif

                <!-- Pickup Information -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">📦 Pickup Details</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <p style="margin: 0 0 15px; color: #4b5563; font-size: 15px; line-height: 1.6;">
                                Our courier partner will contact you to schedule a pickup at your registered address:
                            </p>
                            
                            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #ffffff; border-radius: 6px; padding: 15px;">
                                <tr>
                                    <td style="padding: 15px;">
                                        @php
                                            $address = $returnRequest->pickup_address;
                                        @endphp
                                        <p style="margin: 0; color: #1f2937; font-weight: 600;">{{ $address['name'] ?? $returnRequest->order->user->name }}</p>
                                        <p style="margin: 5px 0 0; color: #6b7280; font-size: 14px; line-height: 1.5;">
                                            {{ $address['address_line_1'] ?? '' }}<br>
                                            @if(!empty($address['address_line_2'])){{ $address['address_line_2'] }}<br>@endif
                                            {{ $address['city'] ?? '' }}, {{ $address['state'] ?? '' }} - {{ $address['pincode'] ?? '' }}<br>
                                            Phone: {{ $address['phone'] ?? '' }}
                                        </p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Instructions -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">📋 Return Instructions</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 12px 15px; background-color: #fef3c7; border-radius: 6px; margin-bottom: 10px;">
                            <p style="margin: 0; color: #92400e; font-size: 14px;">
                                <strong>1.</strong> Pack the item(s) securely in original packaging if available
                            </p>
                        </td>
                    </tr>
                    <tr><td style="height: 10px;"></td></tr>
                    <tr>
                        <td style="padding: 12px 15px; background-color: #fef3c7; border-radius: 6px; margin-bottom: 10px;">
                            <p style="margin: 0; color: #92400e; font-size: 14px;">
                                <strong>2.</strong> Include all accessories, tags, and documentation
                            </p>
                        </td>
                    </tr>
                    <tr><td style="height: 10px;"></td></tr>
                    <tr>
                        <td style="padding: 12px 15px; background-color: #fef3c7; border-radius: 6px; margin-bottom: 10px;">
                            <p style="margin: 0; color: #92400e; font-size: 14px;">
                                <strong>3.</strong> Keep the package ready for pickup during business hours
                            </p>
                        </td>
                    </tr>
                    <tr><td style="height: 10px;"></td></tr>
                    <tr>
                        <td style="padding: 12px 15px; background-color: #fef3c7; border-radius: 6px;">
                            <p style="margin: 0; color: #92400e; font-size: 14px;">
                                <strong>4.</strong> Note down the AWB number from the courier for tracking
                            </p>
                        </td>
                    </tr>
                </table>

                <!-- Refund Timeline -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">💰 Refund Timeline</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <p style="margin: 0; color: #4b5563; font-size: 15px; line-height: 1.6;">
                                Once we receive and verify the returned item(s), your refund of <strong>₹{{ number_format($returnRequest->refund_amount, 2) }}</strong> will be processed to your original payment method within <strong>5-7 business days</strong>.
                            </p>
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
