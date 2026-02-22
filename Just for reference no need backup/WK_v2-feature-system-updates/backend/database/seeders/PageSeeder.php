<?php

namespace Database\Seeders;

use App\Models\Page;
use Illuminate\Database\Seeder;

class PageSeeder extends Seeder
{
    /**
     * Run the database seeds.
     */
    public function run(): void
    {
        $pages = [
            [
                'title' => 'About Us',
                'slug' => 'about-us',
                'content' => '<h2>Welcome to WaferKings</h2>
<p>At WaferKings, we are passionate about bringing you the finest quality wafers and snacks. Our journey began with a simple mission: to provide delicious, high-quality treats that bring joy to every occasion.</p>

<h3>Our Story</h3>
<p>Founded with a love for exceptional taste and quality, WaferKings has grown from a small local brand to a beloved name in premium snacks. We believe that great food brings people together, and every product we create is made with this belief at heart.</p>

<h3>Our Promise</h3>
<ul>
<li><strong>Quality First:</strong> We use only the finest ingredients</li>
<li><strong>Fresh Always:</strong> Our products are made fresh and delivered to your door</li>
<li><strong>Customer Satisfaction:</strong> Your happiness is our top priority</li>
</ul>

<h3>Contact Us</h3>
<p>Have questions? We\'d love to hear from you! Reach out to our friendly customer support team.</p>',
                'meta_title' => 'About Us - WaferKings | Premium Quality Wafers & Snacks',
                'meta_description' => 'Learn about WaferKings - your destination for premium quality wafers and snacks. Discover our story, mission, and commitment to quality.',
                'is_published' => true,
                'show_in_menu' => true,
                'menu_order' => 1,
                'template' => 'default',
            ],
            [
                'title' => 'Contact Us',
                'slug' => 'contact-us',
                'content' => '<h2>Get in Touch</h2>
<p>We\'re here to help! Whether you have a question about your order, need product information, or just want to say hello, we\'d love to hear from you.</p>

<h3>Customer Support</h3>
<p><strong>Email:</strong> support@waferkings.com<br>
<strong>Phone:</strong> +91 XXXXXXXXXX<br>
<strong>Hours:</strong> Monday - Saturday, 9:00 AM - 6:00 PM IST</p>

<h3>Business Inquiries</h3>
<p>For wholesale, partnerships, or media inquiries:<br>
<strong>Email:</strong> business@waferkings.com</p>

<h3>Our Address</h3>
<p>WaferKings Headquarters<br>
[Your Address Line 1]<br>
[City, State - Pincode]<br>
India</p>

<h3>Response Time</h3>
<p>We typically respond to all inquiries within 24-48 business hours. For urgent matters, please call our customer support line.</p>',
                'meta_title' => 'Contact Us - WaferKings | Customer Support',
                'meta_description' => 'Contact WaferKings for customer support, order inquiries, or business partnerships. We\'re here to help!',
                'is_published' => true,
                'show_in_menu' => true,
                'menu_order' => 2,
                'template' => 'default',
            ],
            [
                'title' => 'Shipping Policy',
                'slug' => 'shipping-policy',
                'content' => '<h2>Shipping Information</h2>

<h3>Delivery Areas</h3>
<p>We currently deliver across India. Enter your pincode at checkout to check if we deliver to your location.</p>

<h3>Shipping Rates</h3>
<ul>
<li><strong>Orders above ₹500:</strong> FREE Shipping</li>
<li><strong>Orders below ₹500:</strong> ₹50 flat rate</li>
</ul>

<h3>Delivery Time</h3>
<ul>
<li><strong>Metro Cities:</strong> 2-4 business days</li>
<li><strong>Other Cities:</strong> 4-7 business days</li>
<li><strong>Remote Areas:</strong> 7-10 business days</li>
</ul>

<h3>Order Processing</h3>
<p>Orders are processed within 24 hours of payment confirmation. You will receive a tracking number via email once your order is shipped.</p>

<h3>Track Your Order</h3>
<p>You can track your order status by logging into your account or using the tracking link sent to your email.</p>

<h3>Questions?</h3>
<p>For shipping-related queries, contact us at support@waferkings.com</p>',
                'meta_title' => 'Shipping Policy - WaferKings | Delivery Information',
                'meta_description' => 'Learn about WaferKings shipping policy, delivery times, and shipping rates. Free shipping on orders above ₹500.',
                'is_published' => true,
                'show_in_menu' => true,
                'menu_order' => 3,
                'template' => 'default',
            ],
            [
                'title' => 'Return Policy',
                'slug' => 'return-policy',
                'content' => '<h2>Returns & Refunds</h2>

<h3>Return Window</h3>
<p>You can initiate a return within <strong>7 days</strong> of delivery.</p>

<h3>Eligible for Return</h3>
<ul>
<li>Damaged or defective products</li>
<li>Wrong item received</li>
<li>Product not as described</li>
<li>Quality issues</li>
</ul>

<h3>Not Eligible for Return</h3>
<ul>
<li>Products past the return window</li>
<li>Opened/consumed food items (unless quality issue)</li>
<li>Products without original packaging</li>
</ul>

<h3>How to Return</h3>
<ol>
<li>Log into your account</li>
<li>Go to "My Orders" and select the order</li>
<li>Click "Request Return" and select items</li>
<li>Provide reason and photos (if applicable)</li>
<li>Submit your request</li>
</ol>

<h3>Refund Process</h3>
<p>Once we receive and verify your return, refunds are processed within 5-7 business days to your original payment method.</p>

<h3>Return Shipping</h3>
<p>For defective/wrong items, we arrange free pickup. For other returns, shipping charges may apply.</p>

<h3>Questions?</h3>
<p>Contact us at support@waferkings.com for return-related queries.</p>',
                'meta_title' => 'Return Policy - WaferKings | Easy Returns & Refunds',
                'meta_description' => 'WaferKings return policy. Easy 7-day returns on eligible products. Learn about our refund process and return eligibility.',
                'is_published' => true,
                'show_in_menu' => true,
                'menu_order' => 4,
                'template' => 'default',
            ],
            [
                'title' => 'Privacy Policy',
                'slug' => 'privacy-policy',
                'content' => '<h2>Privacy Policy</h2>
<p><em>Last updated: February 2026</em></p>

<h3>Information We Collect</h3>
<p>We collect information you provide directly to us, including:</p>
<ul>
<li>Name, email, phone number</li>
<li>Shipping and billing addresses</li>
<li>Payment information (processed securely via Razorpay)</li>
<li>Order history and preferences</li>
</ul>

<h3>How We Use Your Information</h3>
<ul>
<li>Process and fulfill your orders</li>
<li>Send order updates and tracking information</li>
<li>Respond to your inquiries</li>
<li>Send promotional communications (with your consent)</li>
<li>Improve our services</li>
</ul>

<h3>Information Security</h3>
<p>We implement industry-standard security measures to protect your personal information. Payment processing is handled securely by Razorpay.</p>

<h3>Data Sharing</h3>
<p>We do not sell your personal information. We share data only with:</p>
<ul>
<li>Shipping partners (for delivery)</li>
<li>Payment processors (for transactions)</li>
<li>As required by law</li>
</ul>

<h3>Your Rights</h3>
<p>You can request access, correction, or deletion of your personal data by contacting us.</p>

<h3>Contact Us</h3>
<p>For privacy-related concerns: privacy@waferkings.com</p>',
                'meta_title' => 'Privacy Policy - WaferKings | Your Data Protection',
                'meta_description' => 'WaferKings privacy policy. Learn how we collect, use, and protect your personal information.',
                'is_published' => true,
                'show_in_menu' => false,
                'menu_order' => 5,
                'template' => 'default',
            ],
            [
                'title' => 'Terms & Conditions',
                'slug' => 'terms-conditions',
                'content' => '<h2>Terms and Conditions</h2>
<p><em>Last updated: February 2026</em></p>

<h3>1. Agreement to Terms</h3>
<p>By accessing or using the WaferKings website and services, you agree to be bound by these Terms and Conditions.</p>

<h3>2. Products and Pricing</h3>
<ul>
<li>All prices are in Indian Rupees (INR) and include applicable taxes</li>
<li>Prices are subject to change without notice</li>
<li>We reserve the right to limit quantities</li>
</ul>

<h3>3. Orders</h3>
<ul>
<li>Order confirmation is subject to product availability</li>
<li>We reserve the right to cancel orders in case of pricing errors or fraud</li>
<li>Payment must be completed for order processing</li>
</ul>

<h3>4. Shipping and Delivery</h3>
<p>Please refer to our Shipping Policy for detailed information.</p>

<h3>5. Returns and Refunds</h3>
<p>Please refer to our Return Policy for detailed information.</p>

<h3>6. Account Responsibility</h3>
<p>You are responsible for maintaining the confidentiality of your account credentials.</p>

<h3>7. Intellectual Property</h3>
<p>All content on this website is the property of WaferKings and is protected by copyright laws.</p>

<h3>8. Limitation of Liability</h3>
<p>WaferKings shall not be liable for any indirect, incidental, or consequential damages.</p>

<h3>9. Changes to Terms</h3>
<p>We reserve the right to modify these terms at any time. Continued use constitutes acceptance of changes.</p>

<h3>10. Contact</h3>
<p>For questions about these terms: legal@waferkings.com</p>',
                'meta_title' => 'Terms & Conditions - WaferKings',
                'meta_description' => 'WaferKings terms and conditions. Read our terms of service, ordering policies, and legal information.',
                'is_published' => true,
                'show_in_menu' => false,
                'menu_order' => 6,
                'template' => 'default',
            ],
            [
                'title' => 'FAQ',
                'slug' => 'faq',
                'content' => '<h2>Frequently Asked Questions</h2>

<h3>Orders & Payment</h3>

<h4>Q: What payment methods do you accept?</h4>
<p>A: We accept all major credit/debit cards, UPI, net banking, and digital wallets via Razorpay.</p>

<h4>Q: How do I track my order?</h4>
<p>A: Once shipped, you\'ll receive a tracking link via email. You can also track orders from your account dashboard.</p>

<h4>Q: Can I cancel my order?</h4>
<p>A: Orders can be cancelled before they are shipped. Contact us immediately for cancellation requests.</p>

<h3>Shipping</h3>

<h4>Q: How long does delivery take?</h4>
<p>A: Metro cities: 2-4 days, Other cities: 4-7 days, Remote areas: 7-10 days.</p>

<h4>Q: Is there free shipping?</h4>
<p>A: Yes! Orders above ₹500 qualify for free shipping.</p>

<h3>Returns</h3>

<h4>Q: What is your return policy?</h4>
<p>A: We offer 7-day returns for defective/damaged products. See our Return Policy for details.</p>

<h4>Q: How long do refunds take?</h4>
<p>A: Refunds are processed within 5-7 business days after we receive and verify the returned item.</p>

<h3>Products</h3>

<h4>Q: Are your products vegetarian?</h4>
<p>A: Yes, all our products are 100% vegetarian.</p>

<h4>Q: What is the shelf life of your products?</h4>
<p>A: Shelf life varies by product. Check the product page or packaging for specific information.</p>

<h3>Still have questions?</h3>
<p>Contact us at support@waferkings.com and we\'ll be happy to help!</p>',
                'meta_title' => 'FAQ - WaferKings | Frequently Asked Questions',
                'meta_description' => 'Find answers to common questions about WaferKings orders, shipping, returns, and products.',
                'is_published' => true,
                'show_in_menu' => true,
                'menu_order' => 7,
                'template' => 'default',
            ],
        ];

        foreach ($pages as $pageData) {
            Page::updateOrCreate(
                ['slug' => $pageData['slug']],
                array_merge($pageData, [
                    'published_at' => $pageData['is_published'] ? now() : null,
                ])
            );
        }

        $this->command->info('Created/Updated ' . count($pages) . ' CMS pages.');
    }
}
