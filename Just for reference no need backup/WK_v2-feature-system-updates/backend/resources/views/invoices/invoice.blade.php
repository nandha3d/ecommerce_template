<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Invoice {{ $invoiceNumber }}</title>
    <style>
        * {
            margin: 0;
            padding: 0;
            box-sizing: border-box;
        }

        body {
            font-family: 'DejaVu Sans', Arial, sans-serif;
            font-size: 12px;
            line-height: 1.5;
            color: #333;
            background: #fff;
        }

        .invoice-container {
            max-width: 800px;
            margin: 0 auto;
            padding: 30px;
        }

        /* Header */
        .header {
            display: table;
            width: 100%;
            margin-bottom: 30px;
            border-bottom: 3px solid #d97706;
            padding-bottom: 20px;
        }

        .company-info {
            display: table-cell;
            width: 60%;
            vertical-align: top;
        }

        .company-name {
            font-size: 28px;
            font-weight: bold;
            color: #d97706;
            margin-bottom: 5px;
        }

        .company-details {
            font-size: 11px;
            color: #666;
        }

        .invoice-title-section {
            display: table-cell;
            width: 40%;
            text-align: right;
            vertical-align: top;
        }

        .invoice-title {
            font-size: 32px;
            font-weight: bold;
            color: #333;
            margin-bottom: 10px;
        }

        .invoice-number {
            font-size: 14px;
            color: #d97706;
            font-weight: bold;
        }

        .invoice-date {
            font-size: 11px;
            color: #666;
            margin-top: 5px;
        }

        /* Customer & Order Info */
        .info-section {
            display: table;
            width: 100%;
            margin-bottom: 30px;
        }

        .bill-to,
        .order-info {
            display: table-cell;
            width: 50%;
            vertical-align: top;
        }

        .section-title {
            font-size: 11px;
            font-weight: bold;
            color: #d97706;
            text-transform: uppercase;
            margin-bottom: 8px;
            letter-spacing: 1px;
        }

        .customer-name {
            font-size: 14px;
            font-weight: bold;
            margin-bottom: 5px;
        }

        .customer-details {
            font-size: 11px;
            color: #666;
        }

        .order-info {
            text-align: right;
        }

        .order-detail {
            font-size: 11px;
            margin-bottom: 5px;
        }

        .order-detail strong {
            color: #333;
        }

        /* Items Table */
        .items-table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 30px;
        }

        .items-table th {
            background: #f8f8f8;
            border-bottom: 2px solid #d97706;
            padding: 12px 10px;
            text-align: left;
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            color: #333;
        }

        .items-table th.text-right {
            text-align: right;
        }

        .items-table th.text-center {
            text-align: center;
        }

        .items-table td {
            padding: 12px 10px;
            border-bottom: 1px solid #eee;
            font-size: 11px;
        }

        .items-table td.text-right {
            text-align: right;
        }

        .items-table td.text-center {
            text-align: center;
        }

        .product-name {
            font-weight: 500;
        }

        /* Summary */
        .summary-section {
            display: table;
            width: 100%;
        }

        .summary-spacer {
            display: table-cell;
            width: 55%;
        }

        .summary-table {
            display: table-cell;
            width: 45%;
        }

        .summary-row {
            display: table;
            width: 100%;
            padding: 8px 0;
            border-bottom: 1px solid #eee;
        }

        .summary-row.total {
            border-bottom: none;
            border-top: 2px solid #d97706;
            margin-top: 10px;
            padding-top: 15px;
        }

        .summary-label {
            display: table-cell;
            text-align: left;
            font-size: 11px;
        }

        .summary-value {
            display: table-cell;
            text-align: right;
            font-size: 11px;
        }

        .summary-row.total .summary-label,
        .summary-row.total .summary-value {
            font-size: 16px;
            font-weight: bold;
            color: #d97706;
        }

        /* Payment Status */
        .payment-status {
            display: inline-block;
            padding: 5px 15px;
            border-radius: 20px;
            font-size: 11px;
            font-weight: bold;
            text-transform: uppercase;
            margin-top: 20px;
        }

        .payment-status.paid {
            background: #dcfce7;
            color: #16a34a;
        }

        .payment-status.cod {
            background: #fef3c7;
            color: #d97706;
        }

        .payment-status.pending {
            background: #fee2e2;
            color: #dc2626;
        }

        /* Footer */
        .footer {
            margin-top: 50px;
            padding-top: 20px;
            border-top: 1px solid #eee;
            text-align: center;
            font-size: 10px;
            color: #999;
        }

        .thank-you {
            font-size: 14px;
            color: #d97706;
            font-weight: bold;
            margin-bottom: 10px;
        }
    </style>
</head>

<body>
    <div class="invoice-container">
        <!-- Header -->
        <div class="header">
            <div class="company-info">
                <div class="company-name">{{ $company['name'] }}</div>
                <div class="company-details">
                    {{ $company['address_line1'] }}<br>
                    {{ $company['address_line2'] }}<br>
                    Email: {{ $company['email'] }}<br>
                    Phone: {{ $company['phone'] }}<br>
                    @if(!empty($company['fssai']))
                        {{ $company['fssai'] }}<br>
                    @endif
                    @if(!empty($company['gstin']))
                        GSTIN: {{ $company['gstin'] }}
                    @endif
                </div>
            </div>
            <div class="invoice-title-section">
                <div class="invoice-title">INVOICE</div>
                <div class="invoice-number">{{ $invoiceNumber }}</div>
                <div class="invoice-date">Date: {{ $invoiceDate }}</div>
            </div>
        </div>

        <!-- Customer & Order Info -->
        <div class="info-section">
            <div class="bill-to">
                <div class="section-title">Bill To</div>
                <div class="customer-name">{{ $customer['name'] }}</div>
                <div class="customer-details">
                    {{ $customer['address'] }}<br>
                    Email: {{ $customer['email'] }}<br>
                    Phone: {{ $customer['phone'] }}
                </div>
            </div>
            <div class="order-info">
                <div class="section-title">Order Details</div>
                <div class="order-detail"><strong>Order ID:</strong> {{ $order->order_id }}</div>
                <div class="order-detail"><strong>Order Date:</strong> {{ $invoiceDate }}</div>
                <div class="order-detail"><strong>Payment Method:</strong> {{ ucfirst($payment_method) }}</div>
            </div>
        </div>

        <!-- Items Table -->
        <table class="items-table">
            <thead>
                <tr>
                    <th style="width: 40%">Product</th>
                    <th class="text-center" style="width: 10%">Qty</th>
                    <th class="text-right" style="width: 15%">Unit Price</th>
                    <th class="text-right" style="width: 10%">GST</th>
                    <th class="text-right" style="width: 15%">Amount</th>
                </tr>
            </thead>
            <tbody>
                @foreach($items as $item)
                    <tr>
                        <td class="product-name">{{ $item['name'] }}</td>
                        <td class="text-center">{{ $item['quantity'] }}</td>
                        <td class="text-right">₹{{ number_format($item['unit_price'], 2) }}</td>
                        <td class="text-right">{{ $item['gst_rate'] }}%</td>
                        <td class="text-right">₹{{ number_format($item['total_with_gst'], 2) }}</td>
                    </tr>
                @endforeach
            </tbody>
        </table>

        <!-- Summary -->
        <div class="summary-section">
            <div class="summary-spacer"></div>
            <div class="summary-table">
                <div class="summary-row">
                    <div class="summary-label">Subtotal</div>
                    <div class="summary-value">₹{{ number_format($subtotal, 2) }}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">GST (5%)</div>
                    <div class="summary-value">₹{{ number_format($gst_amount, 2) }}</div>
                </div>
                <div class="summary-row">
                    <div class="summary-label">Shipping</div>
                    <div class="summary-value">
                        @if($shipping_amount == 0)
                            Free
                        @else
                            ₹{{ number_format($shipping_amount, 2) }}
                        @endif
                    </div>
                </div>
                @if($discount_amount > 0)
                    <div class="summary-row">
                        <div class="summary-label">Discount</div>
                        <div class="summary-value" style="color: #16a34a;">-₹{{ number_format($discount_amount, 2) }}</div>
                    </div>
                @endif
                <div class="summary-row total">
                    <div class="summary-label">Grand Total</div>
                    <div class="summary-value">₹{{ number_format($total, 2) }}</div>
                </div>
            </div>
        </div>

        <!-- Payment Status -->
        <div style="text-align: right; margin-top: 20px;">
            @if($payment_status === 'paid')
                <span class="payment-status paid">✓ Paid</span>
            @elseif($payment_status === 'cod')
                <span class="payment-status cod">Cash on Delivery</span>
            @else
                <span class="payment-status pending">Payment Pending</span>
            @endif
        </div>

        <!-- Footer -->
        <div class="footer">
            <div class="thank-you">Thank you for your order!</div>
            <p>
                This is a computer-generated invoice and does not require a signature.<br>
                For any queries, please contact us at {{ $company['email'] }}
            </p>
        </div>
    </div>
</body>

</html>