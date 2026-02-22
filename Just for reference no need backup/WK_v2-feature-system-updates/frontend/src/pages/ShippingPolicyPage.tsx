import { Truck, Package, MapPin, Clock, CreditCard } from 'lucide-react'

export default function ShippingPolicyPage() {
    const shippingZones = [
        {
            zone: 'Tamil Nadu (Intra-State)',
            cost: '₹40 - ₹60',
            freeAbove: '₹499',
            packNote: 'Buy 5 packs for free shipping',
            couriers: 'Professional Couriers, ST Courier, India Post',
            color: 'from-green-500 to-emerald-600',
        },
        {
            zone: 'South India (Regional)',
            cost: '₹60 - ₹90',
            freeAbove: '₹699',
            packNote: 'Buy 6-7 packs for free shipping',
            couriers: 'DTDC, Delhivery Surface, India Post',
            color: 'from-blue-500 to-cyan-600',
        },
        {
            zone: 'North India (National)',
            cost: '₹80 - ₹150',
            freeAbove: '₹699',
            packNote: 'Buy 6-7 packs for free shipping',
            couriers: 'Delhivery Surface, India Post (Speed Post is cheapest)',
            color: 'from-purple-500 to-violet-600',
        },
    ]

    return (
        <div className="min-h-screen pt-20">
            {/* Hero Section */}
            <section className="py-16 bg-gradient-to-br from-primary-50 via-white to-primary-50/50">
                <div className="container-custom">
                    <div className="max-w-3xl mx-auto text-center">
                        <span className="inline-block px-4 py-2 bg-primary-100 text-primary-700 rounded-full font-medium text-sm mb-6">
                            <Truck className="w-4 h-4 inline mr-2" />
                            Shipping Information
                        </span>
                        <h1 className="font-display text-4xl md:text-5xl font-bold text-gray-900 mb-6">
                            Shipping <span className="gradient-text">Policy</span>
                        </h1>
                        <p className="text-lg text-gray-600">
                            Fast and reliable delivery across India. Know our shipping rates and policies.
                        </p>
                    </div>
                </div>
            </section>

            {/* Zone-Based Shipping */}
            <section className="py-16 bg-white">
                <div className="container-custom">
                    <h2 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-8 text-center">
                        Zone-Based Shipping Rates
                    </h2>

                    <div className="grid md:grid-cols-3 gap-6 mb-12">
                        {shippingZones.map((zone, index) => (
                            <div key={index} className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
                                <div className={`bg-gradient-to-r ${zone.color} p-4 text-white`}>
                                    <h3 className="font-bold text-lg">{zone.zone}</h3>
                                </div>
                                <div className="p-6 space-y-4">
                                    <div className="flex items-center gap-3">
                                        <Package className="w-5 h-5 text-gray-400" />
                                        <div>
                                            <p className="text-sm text-gray-500">Shipping Cost (500g)</p>
                                            <p className="font-bold text-gray-900">{zone.cost}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-center gap-3">
                                        <CreditCard className="w-5 h-5 text-green-500" />
                                        <div>
                                            <p className="text-sm text-gray-500">Free Shipping Above</p>
                                            <p className="font-bold text-green-600">{zone.freeAbove}</p>
                                            <p className="text-xs text-gray-400">{zone.packNote}</p>
                                        </div>
                                    </div>
                                    <div className="flex items-start gap-3">
                                        <Truck className="w-5 h-5 text-gray-400 mt-0.5" />
                                        <div>
                                            <p className="text-sm text-gray-500">Courier Partners</p>
                                            <p className="text-sm text-gray-700">{zone.couriers}</p>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>

                    {/* Additional Info */}
                    <div className="max-w-3xl mx-auto space-y-8">
                        <div className="bg-gray-50 rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <Clock className="w-6 h-6 text-primary-600" />
                                <h3 className="font-bold text-lg text-gray-900">Delivery Time</h3>
                            </div>
                            <ul className="space-y-2 text-gray-600">
                                <li>• <strong>Tamil Nadu:</strong> 2-4 business days</li>
                                <li>• <strong>South India:</strong> 4-6 business days</li>
                                <li>• <strong>North India:</strong> 5-8 business days</li>
                                <li>• <strong>Remote Areas:</strong> May take additional 2-3 days</li>
                            </ul>
                        </div>

                        <div className="bg-gray-50 rounded-2xl p-6">
                            <div className="flex items-center gap-3 mb-4">
                                <MapPin className="w-6 h-6 text-primary-600" />
                                <h3 className="font-bold text-lg text-gray-900">Shipping Details</h3>
                            </div>
                            <ul className="space-y-2 text-gray-600">
                                <li>• Orders are processed within 1-2 business days</li>
                                <li>• Tracking number provided via SMS and Email</li>
                                <li>• Signature required upon delivery</li>
                                <li>• We ship Monday to Saturday (except national holidays)</li>
                                <li>• Cash on Delivery (COD) available with additional ₹40 charge</li>
                            </ul>
                        </div>

                        <div className="bg-primary-50 rounded-2xl p-6 border border-primary-200">
                            <h3 className="font-bold text-lg text-primary-800 mb-3">💡 Pro Tip</h3>
                            <p className="text-primary-700">
                                Buy in bulk to save on shipping! Our wafers stay fresh for 6 months,
                                so stock up and enjoy free shipping on larger orders.
                            </p>
                        </div>
                    </div>
                </div>
            </section>
        </div>
    )
}
