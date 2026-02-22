<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Shipment Update</title>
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
                        'picked_up' => ['icon' => '📦', 'color' => '#3b82f6', 'bg' => '#dbeafe', 'title' => 'Package Picked Up'],
                        'in_transit' => ['icon' => '🚚', 'color' => '#8b5cf6', 'bg' => '#ede9fe', 'title' => 'In Transit'],
                        'out_for_delivery' => ['icon' => '🛵', 'color' => '#f59e0b', 'bg' => '#fef3c7', 'title' => 'Out for Delivery'],
                        'delivered' => ['icon' => '✅', 'color' => '#10b981', 'bg' => '#d1fae5', 'title' => 'Delivered'],
                        'failed' => ['icon' => '⚠️', 'color' => '#ef4444', 'bg' => '#fee2e2', 'title' => 'Delivery Attempt Failed'],
                        'returned' => ['icon' => '↩️', 'color' => '#6b7280', 'bg' => '#f3f4f6', 'title' => 'Package Returned'],
                    ];
                    $config = $statusConfig[$shipment->status] ?? ['icon' => '📦', 'color' => '#3b82f6', 'bg' => '#dbeafe', 'title' => ucfirst(str_replace('_', ' ', $shipment->status))];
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

                @switch($shipment->status)
                    @case('picked_up')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Your package has been picked up from our warehouse and is being prepared for transit. You'll receive another update once it's on the move!
                        </p>
                        @break
                    
                    @case('in_transit')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Your package is currently in transit and making its way to you. Sit tight – it'll be there soon!
                        </p>
                        @break
                    
                    @case('out_for_delivery')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Exciting news! Your package is out for delivery today. Please ensure someone is available to receive it.
                        </p>
                        @break
                    
                    @case('delivered')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            🎉 Your package has been delivered! We hope you love your purchase. If you have any questions or concerns, don't hesitate to reach out.
                        </p>
                        @break
                    
                    @case('failed')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Unfortunately, our delivery partner was unable to complete the delivery. They will attempt delivery again. Please ensure someone is available at the delivery address.
                        </p>
                        @break
                    
                    @case('returned')
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            Your package is being returned to our warehouse. This may happen due to multiple failed delivery attempts or an incorrect address. Our team will contact you shortly.
                        </p>
                        @break
                    
                    @default
                        <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                            There's an update on your shipment. See the details below.
                        </p>
                @endswitch

                <!-- Tracking Details Box -->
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
                                        <span style="color: #6b7280; font-size: 14px;">Tracking Number</span><br>
                                        <span style="color: #1f2937; font-size: 16px; font-weight: 600; font-family: monospace;">{{ $shipment->tracking_number }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0; border-bottom: 1px solid #e5e7eb;">
                                        <span style="color: #6b7280; font-size: 14px;">Carrier</span><br>
                                        <span style="color: #1f2937; font-size: 16px;">{{ ucfirst($shipment->carrier) }}</span>
                                    </td>
                                </tr>
                                @if($shipment->estimated_delivery)
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <span style="color: #6b7280; font-size: 14px;">Estimated Delivery</span><br>
                                        <span style="color: #1f2937; font-size: 16px; font-weight: 600;">{{ $shipment->estimated_delivery->format('M d, Y') }}</span>
                                    </td>
                                </tr>
                                @endif
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Progress Tracker -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px;">
                    @php
                        $steps = ['picked_up', 'in_transit', 'out_for_delivery', 'delivered'];
                        $currentIndex = array_search($shipment->status, $steps);
                        if ($currentIndex === false) $currentIndex = -1;
                    @endphp
                    <tr>
                        <td>
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    @foreach($steps as $index => $step)
                                    <td style="width: 25%; text-align: center; position: relative;">
                                        <div style="width: 30px; height: 30px; border-radius: 50%; margin: 0 auto; display: flex; align-items: center; justify-content: center; font-size: 14px; font-weight: 600;
                                            {{ $index <= $currentIndex ? 'background-color: #1e40af; color: white;' : 'background-color: #e5e7eb; color: #9ca3af;' }}">
                                            {{ $index <= $currentIndex ? '✓' : ($index + 1) }}
                                        </div>
                                        <p style="margin: 8px 0 0; font-size: 11px; color: {{ $index <= $currentIndex ? '#1e40af' : '#9ca3af' }};">
                                            {{ ucfirst(str_replace('_', ' ', $step)) }}
                                        </p>
                                    </td>
                                    @endforeach
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- CTA Button -->
                <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                        <td style="text-align: center; padding: 20px 0;">
                            @php
                                $trackingUrls = [
                                    'delhivery' => 'https://www.delhivery.com/track/package/' . $shipment->tracking_number,
                                    'shiprocket' => 'https://www.shiprocket.in/shipment-tracking/',
                                    'bluedart' => 'https://www.bluedart.com/tracking/' . $shipment->tracking_number,
                                ];
                                $trackingUrl = $trackingUrls[$shipment->carrier] ?? $shipment->tracking_url ?? '#';
                            @endphp
                            <a href="{{ $trackingUrl }}" 
                               style="display: inline-block; background-color: #1e40af; color: #ffffff; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-weight: 600; font-size: 16px; margin-right: 10px;">
                                Track Package
                            </a>
                            <a href="{{ config('app.frontend_url') }}/orders/{{ $order->id }}" 
                               style="display: inline-block; background-color: #ffffff; color: #1e40af; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-weight: 600; font-size: 16px; border: 2px solid #1e40af;">
                                View Order
                            </a>
                        </td>
                    </tr>
                </table>

                @if($shipment->status === 'delivered')
                <!-- Review Request -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-radius: 8px; margin-top: 25px;">
                    <tr>
                        <td style="padding: 20px; text-align: center;">
                            <p style="margin: 0 0 15px; color: #92400e; font-size: 16px; font-weight: 600;">
                                ⭐ How was your experience?
                            </p>
                            <p style="margin: 0 0 15px; color: #78350f; font-size: 14px;">
                                We'd love to hear your feedback! Leave a review and help other customers.
                            </p>
                            <a href="{{ config('app.frontend_url') }}/orders/{{ $order->id }}#review" 
                               style="display: inline-block; background-color: #d97706; color: #ffffff; text-decoration: none; padding: 10px 25px; border-radius: 6px; font-weight: 600; font-size: 14px;">
                                Write a Review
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
