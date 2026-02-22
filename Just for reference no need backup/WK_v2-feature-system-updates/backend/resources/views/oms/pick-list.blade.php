<!DOCTYPE html>
<html lang="en">

<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Pick List - {{ $is_batch ? 'Batch' : $orders->first()->order_id }}</title>
    <style>
        * {
            box-sizing: border-box;
            margin: 0;
            padding: 0;
        }

        body {
            font-family: Arial, sans-serif;
            font-size: 12px;
            padding: 20px;
        }

        .header {
            text-align: center;
            margin-bottom: 20px;
            border-bottom: 2px solid #333;
            padding-bottom: 10px;
        }

        .header h1 {
            font-size: 18px;
            margin-bottom: 5px;
        }

        .header .meta {
            color: #666;
        }

        .order-section {
            margin-bottom: 30px;
            page-break-inside: avoid;
        }

        .order-header {
            background: #f5f5f5;
            padding: 10px;
            margin-bottom: 10px;
            border: 1px solid #ddd;
        }

        .order-header h2 {
            font-size: 14px;
            margin-bottom: 5px;
        }

        .order-header .customer {
            color: #666;
        }

        table {
            width: 100%;
            border-collapse: collapse;
            margin-bottom: 15px;
        }

        th,
        td {
            border: 1px solid #ddd;
            padding: 8px;
            text-align: left;
        }

        th {
            background: #f9f9f9;
            font-weight: bold;
        }

        .qty {
            text-align: center;
            width: 60px;
        }

        .checkbox {
            text-align: center;
            width: 40px;
        }

        .checkbox-box {
            display: inline-block;
            width: 16px;
            height: 16px;
            border: 2px solid #333;
        }

        .footer {
            margin-top: 30px;
            border-top: 1px solid #ddd;
            padding-top: 10px;
            color: #666;
            font-size: 10px;
        }

        .summary {
            background: #f0f0f0;
            padding: 15px;
            margin-bottom: 20px;
        }

        .summary h3 {
            margin-bottom: 10px;
        }

        @media print {
            body {
                padding: 10px;
            }

            .no-print {
                display: none;
            }

            .order-section {
                page-break-inside: avoid;
            }
        }
    </style>
</head>

<body>
    <div class="header">
        <h1>📦 Pick List</h1>
        <div class="meta">
            Generated: {{ $generated_at->format('d M Y, h:i A') }}
            @if($is_batch)
                | {{ $orders->count() }} Orders
            @endif
        </div>
    </div>

    <button class="no-print" onclick="window.print()" style="padding: 10px 20px; margin-bottom: 20px; cursor: pointer;">
        🖨️ Print Pick List
    </button>

    @if($is_batch)
        {{-- Batch Summary --}}
        <div class="summary">
            <h3>📋 Batch Summary (Pick these items)</h3>
            <table>
                <thead>
                    <tr>
                        <th class="checkbox">✓</th>
                        <th>SKU</th>
                        <th>Product</th>
                        <th class="qty">Total Qty</th>
                    </tr>
                </thead>
                <tbody>
                    @php
                        $aggregated = [];
                        foreach ($orders as $order) {
                            foreach ($order->items as $item) {
                                $sku = $item->product->sku ?? $item->product_sku ?? 'N/A';
                                if (!isset($aggregated[$sku])) {
                                    $aggregated[$sku] = [
                                        'sku' => $sku,
                                        'name' => $item->product_name,
                                        'qty' => 0,
                                    ];
                                }
                                $aggregated[$sku]['qty'] += $item->quantity;
                            }
                        }
                    @endphp
                    @foreach($aggregated as $item)
                        <tr>
                            <td class="checkbox"><span class="checkbox-box"></span></td>
                            <td>{{ $item['sku'] }}</td>
                            <td>{{ $item['name'] }}</td>
                            <td class="qty"><strong>{{ $item['qty'] }}</strong></td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endif

    {{-- Individual Orders --}}
    @foreach($orders as $order)
        <div class="order-section">
            <div class="order-header">
                <h2>Order: {{ $order->order_id }}</h2>
                <div class="customer">
                    {{ $order->shipping_name }} | {{ $order->shipping_city }}, {{ $order->shipping_state }}
                </div>
            </div>

            <table>
                <thead>
                    <tr>
                        <th class="checkbox">✓</th>
                        <th>SKU</th>
                        <th>Product</th>
                        <th class="qty">Qty</th>
                    </tr>
                </thead>
                <tbody>
                    @foreach($order->items as $item)
                        <tr>
                            <td class="checkbox"><span class="checkbox-box"></span></td>
                            <td>{{ $item->product->sku ?? $item->product_sku ?? 'N/A' }}</td>
                            <td>{{ $item->product_name }}</td>
                            <td class="qty">{{ $item->quantity }}</td>
                        </tr>
                    @endforeach
                </tbody>
            </table>
        </div>
    @endforeach

    <div class="footer">
        Wafer King | Pick List generated at {{ $generated_at->format('d/m/Y H:i:s') }}
    </div>
</body>

</html>