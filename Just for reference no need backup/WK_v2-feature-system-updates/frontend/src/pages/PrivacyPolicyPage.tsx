import { Shield, Eye, Lock, Database, Share2, Mail } from 'lucide-react'

export default function PrivacyPolicyPage() {
    return (
        <div className="min-h-screen pt-20">
            {/* Hero Section */}
            <section className="py-16 bg-gradient-to-br from-primary-50 via-white to-primary-50/50">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto text-center">
                        <span className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full font-medium text-sm mb-6">
                            <Shield className="w-4 h-4 inline mr-2" />
                            Your Privacy Matters
                        </span>
                        <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                            Privacy <span className="gradient-text">Policy</span>
                        </h1>
                        <p className="text-lg text-gray-600">
                            We are committed to protecting your personal information and being transparent about how we use it.
                        </p>
                    </div>
                </div>
            </section>

            {/* Policy Content */}
            <section className="py-16 bg-white">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto space-y-8">
                        {/* Information We Collect */}
                        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                            <div className="flex items-center gap-3 mb-4">
                                <Eye className="w-6 h-6 text-primary-600" />
                                <h3 className="font-bold text-lg text-gray-900">Information We Collect</h3>
                            </div>
                            <ul className="space-y-3 text-gray-600">
                                <li><strong>Personal Information:</strong> Name, email, phone number, and delivery address when you create an account or place an order.</li>
                                <li><strong>Payment Information:</strong> Payment details are processed securely by our payment partner (Razorpay). We do not store your card details.</li>
                                <li><strong>Order History:</strong> Records of your purchases for order tracking and customer support.</li>
                                <li><strong>Device Information:</strong> Browser type, IP address, and cookies for website functionality and analytics.</li>
                            </ul>
                        </div>

                        {/* How We Use Information */}
                        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                            <div className="flex items-center gap-3 mb-4">
                                <Database className="w-6 h-6 text-primary-600" />
                                <h3 className="font-bold text-lg text-gray-900">How We Use Your Information</h3>
                            </div>
                            <ul className="space-y-3 text-gray-600">
                                <li>• Process and fulfill your orders</li>
                                <li>• Send order confirmations and shipping updates</li>
                                <li>• Provide customer support</li>
                                <li>• Send promotional emails (only if you opt-in)</li>
                                <li>• Improve our website and services</li>
                                <li>• Prevent fraud and ensure security</li>
                            </ul>
                        </div>

                        {/* Data Protection */}
                        <div className="bg-green-50 rounded-2xl p-6 border border-green-200">
                            <div className="flex items-center gap-3 mb-4">
                                <Lock className="w-6 h-6 text-green-600" />
                                <h3 className="font-bold text-lg text-gray-900">Data Protection</h3>
                            </div>
                            <ul className="space-y-2 text-gray-600">
                                <li>✓ All data transmitted via SSL encryption</li>
                                <li>✓ Secure payment processing via Razorpay</li>
                                <li>✓ Regular security audits and updates</li>
                                <li>✓ Limited employee access to personal data</li>
                                <li>✓ Data stored on secure servers in India</li>
                            </ul>
                        </div>

                        {/* Information Sharing */}
                        <div className="bg-white rounded-2xl p-6 shadow-lg border border-gray-100">
                            <div className="flex items-center gap-3 mb-4">
                                <Share2 className="w-6 h-6 text-primary-600" />
                                <h3 className="font-bold text-lg text-gray-900">Information Sharing</h3>
                            </div>
                            <p className="text-gray-600 mb-4">We do not sell your personal information. We may share data with:</p>
                            <ul className="space-y-2 text-gray-600">
                                <li>• <strong>Delivery Partners:</strong> To fulfill your orders</li>
                                <li>• <strong>Payment Processors:</strong> To process transactions</li>
                                <li>• <strong>Legal Authorities:</strong> When required by law</li>
                            </ul>
                        </div>

                        {/* Your Rights */}
                        <div className="bg-gray-50 rounded-2xl p-6">
                            <h3 className="font-bold text-lg text-gray-900 mb-4">Your Rights</h3>
                            <ul className="space-y-2 text-gray-600">
                                <li>• <strong>Access:</strong> Request a copy of your personal data</li>
                                <li>• <strong>Correction:</strong> Update inaccurate information</li>
                                <li>• <strong>Deletion:</strong> Request deletion of your account and data</li>
                                <li>• <strong>Opt-out:</strong> Unsubscribe from marketing emails anytime</li>
                            </ul>
                        </div>

                        {/* Cookies */}
                        <div className="bg-gray-50 rounded-2xl p-6">
                            <h3 className="font-bold text-lg text-gray-900 mb-4">Cookies</h3>
                            <p className="text-gray-600">
                                We use cookies to enhance your browsing experience, remember your preferences,
                                and analyze website traffic. You can control cookies through your browser settings.
                            </p>
                        </div>

                        {/* Contact */}
                        <div className="bg-primary-50 rounded-2xl p-6 border border-primary-200">
                            <div className="flex items-center gap-3 mb-4">
                                <Mail className="w-6 h-6 text-primary-600" />
                                <h3 className="font-bold text-lg text-primary-800">Privacy Concerns?</h3>
                            </div>
                            <p className="text-primary-700 mb-2">
                                Contact our Data Protection Officer at <strong>support@waferking.com</strong>
                            </p>
                            <p className="text-sm text-primary-600">
                                Last updated: January 2026
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
