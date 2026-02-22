<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Return Request Update</title>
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
                <div style="width: 80px; height: 80px; background-color: #fee2e2; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">
                    <span style="font-size: 40px;">❌</span>
                </div>
            </td>
        </tr>

        <!-- Main Content -->
        <tr>
            <td style="padding: 20px 30px;">
                <h2 style="color: #dc2626; text-align: center; margin: 0 0 20px;">Return Request Could Not Be Approved</h2>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 15px;">
                    Hi {{ $returnRequest->order->user->name }},
                </p>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                    We've carefully reviewed your return request and unfortunately, we're unable to approve it at this time. We understand this may be disappointing, and we want to explain why.
                </p>

                <!-- Return Details Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef2f2; border: 1px solid #fca5a5; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #fecaca;">
                                        <span style="color: #991b1b; font-size: 14px;">Return ID</span><br>
                                        <span style="color: #7f1d1d; font-size: 16px; font-weight: 600;">#{{ $returnRequest->id }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #fecaca;">
                                        <span style="color: #991b1b; font-size: 14px;">Order Number</span><br>
                                        <span style="color: #7f1d1d; font-size: 16px; font-weight: 600;">#{{ $returnRequest->order->order_number }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <span style="color: #991b1b; font-size: 14px;">Status</span><br>
                                        <span style="color: #7f1d1d; font-size: 16px; font-weight: 600;">Rejected</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Reason for Rejection -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">📋 Reason for Rejection</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-left: 4px solid #dc2626; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <p style="margin: 0; color: #4b5563; font-size: 15px; line-height: 1.6;">
                                {{ $returnRequest->admin_notes ?? 'The item(s) did not meet our return policy criteria. This could be due to the return window expiring, product damage not covered under warranty, or missing original packaging/tags.' }}
                            </p>
                        </td>
                    </tr>
                </table>

                <!-- Common Rejection Reasons -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">ℹ️ Return Policy Reminders</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 10px 0;">
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 24px; vertical-align: top;">
                                        <span style="color: #6b7280;">•</span>
                                    </td>
                                    <td style="padding-left: 8px;">
                                        <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.5;">Returns must be initiated within 7 days of delivery</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0;">
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 24px; vertical-align: top;">
                                        <span style="color: #6b7280;">•</span>
                                    </td>
                                    <td style="padding-left: 8px;">
                                        <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.5;">Products must be unused, unwashed, and in original packaging</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0;">
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 24px; vertical-align: top;">
                                        <span style="color: #6b7280;">•</span>
                                    </td>
                                    <td style="padding-left: 8px;">
                                        <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.5;">All tags and accessories must be intact</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                    <tr>
                        <td style="padding: 10px 0;">
                            <table cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 24px; vertical-align: top;">
                                        <span style="color: #6b7280;">•</span>
                                    </td>
                                    <td style="padding-left: 8px;">
                                        <p style="margin: 0; color: #4b5563; font-size: 14px; line-height: 1.5;">Certain products like food items may not be eligible for returns</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- What You Can Do -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">🤝 What You Can Do</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f0f9ff; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <p style="margin: 0 0 15px; color: #0369a1; font-size: 15px; line-height: 1.6;">
                                If you believe this decision was made in error or have additional information to share, please don't hesitate to contact our support team. We're here to help!
                            </p>
                            <p style="margin: 0; color: #0369a1; font-size: 15px; line-height: 1.6;">
                                You can also review our complete <a href="{{ config('app.frontend_url') }}/page/return-policy" style="color: #1e40af; text-decoration: underline;">Return Policy</a> for more details.
                            </p>
                        </td>
                    </tr>
                </table>

                <!-- CTA Buttons -->
                <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                        <td style="text-align: center; padding: 20px 0;">
                            <a href="mailto:support@waferkings.com?subject=Return%20Request%20%23{{ $returnRequest->id }}%20Appeal" 
                               style="display: inline-block; background-color: #1e40af; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-weight: 600; font-size: 16px; margin-right: 10px;">
                                Contact Support
                            </a>
                            <a href="{{ config('app.frontend_url') }}/orders/{{ $returnRequest->order->id }}" 
                               style="display: inline-block; background-color: #ffffff; color: #1e40af; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-weight: 600; font-size: 16px; border: 2px solid #1e40af;">
                                View Order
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
