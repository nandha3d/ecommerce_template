<!DOCTYPE html>
<html lang="en">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>{{ $product->name }} | Supplement Ecommerce</title>
    <meta name="description" content="{{ $product->description }}">
    <meta name="keywords" content="{{ $product->meta_keywords ?? 'supplements, health, fitness' }}">
    
    <!-- Open Graph -->
    <meta property="og:title" content="{{ $product->name }}">
    <meta property="og:description" content="{{ $product->description }}">
    <meta property="og:image" content="{{ $product->base_image_url }}">
    <meta property="og:type" content="product">
    
    <!-- JSON-LD Structured Data -->
    <script type="application/ld+json">
    {
      "@context": "https://schema.org/",
      "@type": "Product",
      "name": "{{ $product->name }}",
      "image": [
        "{{ $product->base_image_url }}"
      ],
      "description": "{{ $product->description }}",
      "sku": "{{ $product->defaultVariant->sku ?? $product->sku }}",
      "brand": {
          "@type": "Brand",
          "name": "{{ $product->brand->name ?? 'Supplement Brand' }}"
      },
      "offers": {
        "@type": "Offer",
        "url": "{{ url('/product/' . $product->slug) }}",
        "priceCurrency": "{{ config('app.currency', 'INR') }}",
        "price": "{{ ($product->defaultVariant->price ?? $product->price) / 100 }}",
        "availability": "https://schema.org/InStock"
      }
    }
    </script>
</head>
<body>
    <h1>{{ $product->name }}</h1>
    <p>{{ $product->description }}</p>
    <div>Price: {{ ($product->defaultVariant->price ?? $product->price) / 100 }} {{ config('app.currency', 'INR') }}</div>
</body>
</html>
