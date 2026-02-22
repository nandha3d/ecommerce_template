import { FileText, CheckCircle } from 'lucide-react'

export default function TermsPage() {
    const sections = [
        {
            title: '1. Acceptance of Terms',
            content: `By accessing and using the Wafer King website (waferking.com) and placing orders, you agree to be bound by these Terms and Conditions. If you do not agree to these terms, please do not use our services.`
        },
        {
            title: '2. Products and Pricing',
            content: `All products displayed on our website are subject to availability. Prices are in Indian Rupees (INR) and inclusive of applicable GST. We reserve the right to modify prices without prior notice. Product images are for illustrative purposes and actual products may vary slightly.`
        },
        {
            title: '3. Orders and Payment',
            content: `Orders are confirmed only after successful payment. We accept UPI, Credit/Debit Cards, Net Banking, and Cash on Delivery (COD). COD orders have an additional ₹40 handling charge. We reserve the right to cancel orders in case of pricing errors, stock unavailability, or suspected fraudulent activity.`
        },
        {
            title: '4. Shipping and Delivery',
            content: `We ship across India. Delivery times vary by location (2-8 business days). Shipping charges are zone-based. Free shipping is available on orders above ₹499 for Tamil Nadu and ₹699 for rest of India. Risk of loss passes to you upon delivery.`
        },
        {
            title: '5. Returns and Refunds',
            content: `Returns are accepted within 7 days of delivery for damaged, wrong, or quality-defective products. Refunds are processed within 5-7 business days after approval. Please refer to our Refund Policy for detailed information.`
        },
        {
            title: '6. User Accounts',
            content: `You are responsible for maintaining the confidentiality of your account credentials. You agree to provide accurate information during registration. We may suspend accounts that violate our terms or engage in fraudulent activity.`
        },
        {
            title: '7. Intellectual Property',
            content: `All content on this website including logos, text, images, and design are the property of Wafer King and protected by intellectual property laws. You may not reproduce, distribute, or use our content without written permission.`
        },
        {
            title: '8. Limitation of Liability',
            content: `Wafer King shall not be liable for any indirect, incidental, or consequential damages arising from the use of our products or services. Our liability is limited to the purchase price of the products ordered.`
        },
        {
            title: '9. Product Information',
            content: `We strive to provide accurate product information including ingredients and nutritional facts. However, we recommend checking the actual product packaging for the most current information, especially for allergens.`
        },
        {
            title: '10. Governing Law',
            content: `These terms are governed by the laws of India. Any disputes shall be subject to the exclusive jurisdiction of courts in Erode, Tamil Nadu.`
        },
        {
            title: '11. Contact Information',
            content: `For questions regarding these terms, contact us at support@waferking.com or call +91 63853 55977.`
        },
        {
            title: '12. Changes to Terms',
            content: `We may update these terms from time to time. Continued use of our services after changes constitutes acceptance of the new terms. Last updated: January 2026.`
        },
    ]

    return (
        <div className="min-h-screen pt-20">
            {/* Hero Section */}
            <section className="py-16 bg-gradient-to-br from-primary-50 via-white to-primary-50/50">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto text-center">
                        <span className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full font-medium text-sm mb-6">
                            <FileText className="w-4 h-4 inline mr-2" />
                            Legal
                        </span>
                        <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                            Terms & <span className="gradient-text">Conditions</span>
                        </h1>
                        <p className="text-lg text-gray-600">
                            Please read these terms carefully before using our services.
                        </p>
                    </div>
                </div>
            </section>

            {/* Terms Content */}
            <section className="py-16 bg-white">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto space-y-8">
                        {sections.map((section, index) => (
                            <div key={index} className="bg-gray-50 rounded-xl p-6">
                                <div className="flex items-start gap-3 mb-3">
                                    <CheckCircle className="w-5 h-5 text-primary-600 mt-0.5 flex-shrink-0" />
                                    <h3 className="font-bold text-lg text-gray-900">{section.title}</h3>
                                </div>
                                <p className="text-gray-600 leading-relaxed pl-8">{section.content}</p>
                            </div>
                        ))}
                    </div>
                </div>
            </section>
        </div>
    )
}
