import { Shield, AlertCircle, CheckCircle, XCircle, Clock, Mail } from 'lucide-react'

export default function RefundPolicyPage() {
    return (
        <div className="min-h-screen pt-20">
            {/* Hero Section */}
            <section className="py-16 bg-gradient-to-br from-primary-50 via-white to-primary-50/50">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto text-center">
                        <span className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full font-medium text-sm mb-6">
                            <Shield className="w-4 h-4 inline mr-2" />
                            Customer Protection
                        </span>
                        <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                            Refund & Return <span className="gradient-text">Policy</span>
                        </h1>
                        <p className="text-lg text-gray-600">
                            Your satisfaction is our priority. Learn about our hassle-free return process.
                        </p>
                    </div>
                </div>
            </section>

            {/* Policy Content */}
            <section className="py-16 bg-white">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto space-y-8">
                        {/* Return Window */}
                        <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                            <div className="flex items-center gap-3 mb-4">
                                <CheckCircle className="w-6 h-6 text-green-600" />
                                <h3 className="font-bold text-lg text-gray-900">7-Day Return Window</h3>
                            </div>
                            <p className="text-gray-600">
                                We accept returns within 7 days of delivery. If you're not satisfied with your purchase
                                or received a damaged product, we'll make it right.
                            </p>
                        </div>

                        {/* Eligible for Return */}
                        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                            <div className="flex items-center gap-3 mb-4">
                                <CheckCircle className="w-6 h-6 text-green-600" />
                                <h3 className="font-bold text-lg text-gray-900">Eligible for Return/Refund</h3>
                            </div>
                            <ul className="space-y-3 text-gray-600">
                                <li className="flex items-start gap-2">
                                    <span className="text-green-500 mt-1">✓</span>
                                    Damaged or broken products during transit
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-500 mt-1">✓</span>
                                    Wrong product delivered
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-500 mt-1">✓</span>
                                    Product quality issues (stale, bad taste)
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-500 mt-1">✓</span>
                                    Missing items from order
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-green-500 mt-1">✓</span>
                                    Expired products (check manufacturing date)
                                </li>
                            </ul>
                        </div>

                        {/* Not Eligible */}
                        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                            <div className="flex items-center gap-3 mb-4">
                                <XCircle className="w-6 h-6 text-red-500" />
                                <h3 className="font-bold text-lg text-gray-900">Not Eligible for Return</h3>
                            </div>
                            <ul className="space-y-3 text-gray-600">
                                <li className="flex items-start gap-2">
                                    <span className="text-red-500 mt-1">✗</span>
                                    Products opened or partially consumed (unless quality issue)
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-500 mt-1">✗</span>
                                    Return request after 7 days of delivery
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-500 mt-1">✗</span>
                                    Products damaged due to improper storage by customer
                                </li>
                                <li className="flex items-start gap-2">
                                    <span className="text-red-500 mt-1">✗</span>
                                    Change of mind (we encourage trying our products!)
                                </li>
                            </ul>
                        </div>

                        {/* Refund Process */}
                        <div className="bg-gray-50 rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <Clock className="w-6 h-6 text-primary-600" />
                                <h3 className="font-bold text-lg text-gray-900">Refund Process</h3>
                            </div>
                            <div className="space-y-4 text-gray-600">
                                <p><strong>Step 1:</strong> Contact us within 7 days of delivery with order details and photos of the issue.</p>
                                <p><strong>Step 2:</strong> Our team will review and respond within 24-48 hours.</p>
                                <p><strong>Step 3:</strong> Once approved, refund will be initiated to your original payment method.</p>
                                <p><strong>Step 4:</strong> Refund will reflect in 5-7 business days depending on your bank.</p>
                            </div>
                        </div>

                        {/* Contact for Returns */}
                        <div className="bg-primary-50 rounded-2xl p-6 border border-primary-200">
                            <div className="flex items-center gap-3 mb-4">
                                <Mail className="w-6 h-6 text-primary-600" />
                                <h3 className="font-bold text-lg text-primary-800">Contact for Returns</h3>
                            </div>
                            <p className="text-primary-700 mb-2">
                                Email: <strong>support@waferking.com</strong>
                            </p>
                            <p className="text-primary-700">
                                Phone: <strong>+91 63853 55977</strong> (Mon-Sat, 9AM-6PM)
                            </p>
                        </div>

                        {/* Important Note */}
                        <div className="bg-amber-50 rounded-2xl p-6 border border-amber-200">
                            <div className="flex items-center gap-3 mb-4">
                                <AlertCircle className="w-6 h-6 text-amber-600" />
                                <h3 className="font-bold text-lg text-amber-800">Important Note</h3>
                            </div>
                            <p className="text-amber-700">
                                Please take photos/video while opening the package as proof in case of damaged or missing items.
                                This helps us process your claim faster.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
