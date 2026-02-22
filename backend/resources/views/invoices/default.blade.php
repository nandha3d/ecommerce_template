<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Invoice - {{ $order->order_number }}</title>
    <style>
        body { font-family: 'Helvetica Neue', Helvetica, Arial, sans-serif; color: #333; line-height: 1.5; }
        .invoice-box { max-width: 800px; margin: auto; padding: 30px; border: 1px solid #eee; box-shadow: 0 0 10px rgba(0, 0, 0, .15); font-size: 14px; }
        .invoice-box table { width: 100%; line-height: inherit; text-align: left; border-collapse: collapse; }
        .invoice-box table td { padding: 5px; vertical-align: top; }
        .invoice-box table tr td:nth-child(2) { text-align: right; }
        .invoice-box table tr.top table td { padding-bottom: 20px; }
        .invoice-box table tr.top table td.title { font-size: 45px; line-height: 45px; color: #333; font-weight: bold; }
        .invoice-box table tr.information table td { padding-bottom: 40px; }
        .invoice-box table tr.heading td { background: #f8f9fa; border-bottom: 1px solid #ddd; font-weight: bold; }
        .invoice-box table tr.item td { border-bottom: 1px solid #eee; }
        .invoice-box table tr.item.last td { border-bottom: none; }
        .invoice-box table tr.total td:nth-child(2) { border-top: 2px solid #eee; font-weight: bold; font-size: 18px; color: #d9534f; }
        .invoice-box table tr.details td { padding-bottom: 20px; }
        .footer { margin-top: 30px; text-align: center; color: #777; font-size: 12px; }
        .badge { padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: bold; }
        .badge-paid { background: #dff0d8; color: #3c763d; }
        .badge-pending { background: #fcf8e3; color: #8a6d3b; }
    </style>
</head>
<body>
    <div class="invoice-box">
        <table>
            <tr class="top">
                <td colspan="2">
                    <table>
                        <tr>
                            <td class="title">SUPPLEPRO</td>
                            <td>
                                Invoice #: {{ $order->order_number }}<br>
                                Date: {{ $order->created_at->format('M d, Y') }}<br>
                                Status: <span class="badge {{ $order->payment_status === 'paid' ? 'badge-paid' : 'badge-pending' }}">{{ strtoupper($order->payment_status) }}</span>
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr class="information">
                <td colspan="2">
                    <table>
                        <tr>
                            <td>
                                <strong>Billed To:</strong><br>
                                {{ $order->user->name }}<br>
                                {{ $order->billingAddress->address_line1 ?? $order->user->email }}<br>
                                {{ $order->billingAddress->city ?? '' }}, {{ $order->billingAddress->state ?? '' }}<br>
                                {{ $order->billingAddress->pincode ?? '' }}
                            </td>
                            <td>
                                <strong>Shipped To:</strong><br>
                                {{ $order->shippingAddress->address_line1 ?? 'N/A' }}<br>
                                {{ $order->shippingAddress->city ?? '' }}, {{ $order->shippingAddress->state ?? '' }}<br>
                                {{ $order->shippingAddress->pincode ?? '' }}
                            </td>
                        </tr>
                    </table>
                </td>
            </tr>
            <tr class="heading">
                <td>Item</td>
                <td>Price</td>
            </tr>
            @foreach($order->items as $item)
            <tr class="item {{ $loop->last ? 'last' : '' }}">
                <td>
                    {{ $item->product->name }}<br>
                    <small>Qty: {{ $item->quantity }} @ {{ number_format($item->unit_price / 100, 2) }}</small>
                </td>
                <td>{{ number_format($item->total_price / 100, 2) }}</td>
            </tr>
            @endforeach
            <tr class="details">
                <td colspan="2"></td>
            </tr>
            <tr class="total">
                <td></td>
                <td>Total: {{ $order->currency_code }} {{ number_format($order->total / 100, 2) }}</td>
            </tr>
        </table>
        <div class="footer">
            Thank you for your business!<br>
            If you have any questions, please contact support@supplepro.com
        </div>
    </div>
</body>
</html>
