<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width, initial-scale=1">
    <title>Your Order Has Been Shipped!</title>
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
                <div style="width: 80px; height: 80px; background-color: #dbeafe; border-radius: 50%; display: inline-flex; align-items: center; justify-content: center;">
                    <span style="font-size: 40px;">🚚</span>
                </div>
            </td>
        </tr>

        <!-- Main Content -->
        <tr>
            <td style="padding: 20px 30px;">
                <h2 style="color: #1e40af; text-align: center; margin: 0 0 20px;">Your Order is On Its Way!</h2>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 15px;">
                    Hi {{ $order->user->name }},
                </p>
                
                <p style="color: #4b5563; font-size: 16px; line-height: 1.6; margin: 0 0 25px;">
                    Great news! Your order has been shipped and is on its way to you. Here are your tracking details:
                </p>

                <!-- Tracking Box -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #eff6ff; border: 2px solid #3b82f6; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 25px; text-align: center;">
                            <p style="margin: 0 0 10px; color: #3b82f6; font-size: 14px; font-weight: 600; text-transform: uppercase;">Tracking Number</p>
                            <p style="margin: 0 0 20px; color: #1e3a8a; font-size: 24px; font-weight: 700; font-family: monospace;">{{ $shipment->tracking_number }}</p>
                            
                            <table width="100%" cellpadding="0" cellspacing="0">
                                <tr>
                                    <td style="width: 50%; padding: 10px; border-right: 1px solid #bfdbfe;">
                                        <p style="margin: 0; color: #6b7280; font-size: 12px;">Carrier</p>
                                        <p style="margin: 5px 0 0; color: #1f2937; font-size: 16px; font-weight: 600;">{{ ucfirst($shipment->carrier) }}</p>
                                    </td>
                                    <td style="width: 50%; padding: 10px;">
                                        <p style="margin: 0; color: #6b7280; font-size: 12px;">Estimated Delivery</p>
                                        <p style="margin: 5px 0 0; color: #1f2937; font-size: 16px; font-weight: 600;">{{ $shipment->estimated_delivery ? $shipment->estimated_delivery->format('M d, Y') : 'In Transit' }}</p>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Track Button -->
                <table width="100%" cellpadding="0" cellspacing="0" style="margin-bottom: 25px;">
                    <tr>
                        <td style="text-align: center;">
                            @php
                                $trackingUrls = [
                                    'delhivery' => 'https://www.delhivery.com/track/package/' . $shipment->tracking_number,
                                    'shiprocket' => 'https://www.shiprocket.in/shipment-tracking/',
                                    'bluedart' => 'https://www.bluedart.com/tracking/' . $shipment->tracking_number,
                                ];
                                $trackingUrl = $trackingUrls[$shipment->carrier] ?? $shipment->tracking_url ?? '#';
                            @endphp
                            <a href="{{ $trackingUrl }}" 
                               style="display: inline-block; background-color: #1e40af; color: #ffffff; text-decoration: none; padding: 14px 40px; border-radius: 6px; font-weight: 600; font-size: 16px;">
                                Track Your Package
                            </a>
                        </td>
                    </tr>
                </table>

                <!-- Order Details -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">📦 Order Details</h3>
                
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
                                        <span style="color: #6b7280; font-size: 14px;">Order Date</span><br>
                                        <span style="color: #1f2937; font-size: 16px;">{{ $order->created_at->format('M d, Y') }}</span>
                                    </td>
                                </tr>
                                <tr>
                                    <td style="padding: 8px 0;">
                                        <span style="color: #6b7280; font-size: 14px;">Total Amount</span><br>
                                        <span style="color: #1f2937; font-size: 16px; font-weight: 600;">₹{{ number_format($order->total, 2) }}</span>
                                    </td>
                                </tr>
                            </table>
                        </td>
                    </tr>
                </table>

                <!-- Items Shipped -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">🛍️ Items in This Shipment</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="border: 1px solid #e5e7eb; border-radius: 8px; margin-bottom: 25px;">
                    @foreach($order->items as $item)
                    <tr style="border-bottom: 1px solid #e5e7eb;">
                        <td style="padding: 15px; width: 60px;">
                            @if($item->product && $item->product->image)
                            <img src="{{ $item->product->image }}" alt="{{ $item->product->name ?? 'Product' }}" style="width: 60px; height: 60px; object-fit: cover; border-radius: 6px;">
                            @else
                            <div style="width: 60px; height: 60px; background-color: #e5e7eb; border-radius: 6px;"></div>
                            @endif
                        </td>
                        <td style="padding: 15px;">
                            <p style="margin: 0 0 5px; color: #1f2937; font-weight: 600;">{{ $item->product->name ?? 'Product' }}</p>
                            <p style="margin: 0; color: #6b7280; font-size: 14px;">Qty: {{ $item->quantity }}</p>
                        </td>
                        <td style="padding: 15px; text-align: right;">
                            <span style="color: #1f2937; font-weight: 600;">₹{{ number_format($item->price * $item->quantity, 2) }}</span>
                        </td>
                    </tr>
                    @endforeach
                </table>

                <!-- Delivery Address -->
                <h3 style="color: #1f2937; font-size: 18px; margin: 0 0 15px;">📍 Delivery Address</h3>
                
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #f3f4f6; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            @php
                                $address = $order->shipping_address;
                            @endphp
                            <p style="margin: 0; color: #1f2937; font-weight: 600;">{{ $address['name'] ?? $order->user->name }}</p>
                            <p style="margin: 5px 0 0; color: #6b7280; font-size: 14px; line-height: 1.5;">
                                {{ $address['address_line_1'] ?? '' }}<br>
                                @if(!empty($address['address_line_2'])){{ $address['address_line_2'] }}<br>@endif
                                {{ $address['city'] ?? '' }}, {{ $address['state'] ?? '' }} - {{ $address['pincode'] ?? '' }}<br>
                                Phone: {{ $address['phone'] ?? '' }}
                            </p>
                        </td>
                    </tr>
                </table>

                <!-- Help Section -->
                <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #fef3c7; border-radius: 8px; margin-bottom: 25px;">
                    <tr>
                        <td style="padding: 20px;">
                            <p style="margin: 0 0 10px; color: #92400e; font-weight: 600;">
                                💡 Helpful Tips
                            </p>
                            <ul style="margin: 0; padding-left: 20px; color: #78350f; font-size: 14px; line-height: 1.8;">
                                <li>Keep your phone handy - the delivery partner may call you</li>
                                <li>Ensure someone is available at the delivery address</li>
                                <li>Check the package for any damage before accepting</li>
                            </ul>
                        </td>
                    </tr>
                </table>

                <!-- View Order Button -->
                <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                        <td style="text-align: center; padding: 10px 0;">
                            <a href="{{ config('app.frontend_url') }}/orders/{{ $order->id }}" 
                               style="display: inline-block; background-color: #ffffff; color: #1e40af; text-decoration: none; padding: 14px 30px; border-radius: 6px; font-weight: 600; font-size: 16px; border: 2px solid #1e40af;">
                                View Full Order Details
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
