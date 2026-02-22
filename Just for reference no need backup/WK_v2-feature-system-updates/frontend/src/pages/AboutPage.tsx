import { Link } from 'react-router-dom'
import { Leaf, Heart, Users, Globe, Award, ArrowRight } from 'lucide-react'
import { SEO, generateBreadcrumbSchema } from '../components/seo/SEO'

export default function AboutPage() {
    const values = [
        {
            name: 'Traditional Values',
            role: 'Our Foundation',
            description: 'Rooted in ancient traditional wisdom passed down through generations.',
            icon: Leaf,
            color: 'from-amber-500 to-amber-700',
        },
        {
            name: 'Quality First',
            role: 'Our Promise',
            description: 'Only the finest natural ingredients make it to our products.',
            icon: Award,
            color: 'from-yellow-500 to-amber-600',
        },
        {
            name: 'Customer Love',
            role: 'Our Priority',
            description: 'Over 10,000 happy customers across 5+ cities in India.',
            icon: Heart,
            color: 'from-amber-600 to-amber-800',
        },
    ]

    const stats = [
        { value: '10K+', label: 'Happy Customers' },
        { value: '5+', label: 'Cities Served' },
        { value: '4', label: 'Herbal Varieties' },
        { value: '100%', label: 'Natural' },
    ]

    return (
        <>
            <SEO
                title="About Us"
                description="Learn about Wafer King's journey of bringing ancient traditional wisdom to modern snacking. Premium black rice wafers infused with traditional herbs."
                canonicalUrl="/about"
                structuredData={generateBreadcrumbSchema([
                    { name: 'Home', url: '/' },
                    { name: 'About Us', url: '/about' },
                ])}
            />
            <div className="min-h-screen">
                {/* Hero Section with Logo */}
                <section className="pt-24 pb-20 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950 relative overflow-hidden">
                    {/* Background decorations */}
                    <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl" />

                    <div className="container-custom relative z-10">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            {/* Logo Section */}
                            <div className="flex justify-center lg:justify-start">
                                <div className="relative">
                                    <div className="absolute inset-0 bg-gradient-to-br from-amber-500/20 to-yellow-500/20 rounded-full blur-3xl scale-110" />
                                    <img
                                        src="/images/waferkings-logo.png"
                                        alt="Wafer King Logo"
                                        className="relative w-80 h-80 object-contain"
                                    />
                                </div>
                            </div>

                            {/* Content */}
                            <div className="text-center lg:text-left">
                                <span className="inline-block px-4 py-2 bg-amber-500/20 text-amber-400 rounded-full font-medium text-sm mb-6 border border-amber-500/30">
                                    Our Story
                                </span>
                                <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-6">
                                    Bringing Ancient Wisdom to <span className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 bg-clip-text text-transparent">Modern Snacking</span>
                                </h1>
                                <p className="text-lg text-stone-300 leading-relaxed mb-8">
                                    Wafer King was born from a passion to combine traditional herbal ingredients
                                    with the convenience of modern snacking. Our journey began with a simple idea:
                                    healthy snacks shouldn't compromise on taste.
                                </p>
                                <div className="flex flex-wrap gap-4 justify-center lg:justify-start">
                                    <div className="flex items-center gap-2 text-amber-400">
                                        <Globe className="w-5 h-5" />
                                        <span className="font-medium">Pan-India Delivery</span>
                                    </div>
                                    <div className="flex items-center gap-2 text-amber-400">
                                        <Users className="w-5 h-5" />
                                        <span className="font-medium">10K+ Happy Customers</span>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>

                {/* Stats Section */}
                <section className="py-16 bg-gradient-to-r from-amber-600 via-amber-500 to-yellow-500">
                    <div className="container-custom">
                        <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
                            {stats.map((stat, index) => (
                                <div key={index} className="text-center">
                                    <p className="text-4xl md:text-5xl font-bold text-stone-900 mb-2">{stat.value}</p>
                                    <p className="text-stone-800">{stat.label}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* Mission Section - Warm Gradient */}
                <section className="py-20 bg-gradient-to-br from-amber-50 via-orange-50/50 to-amber-100/30">
                    <div className="container-custom">
                        <div className="max-w-3xl mx-auto text-center">
                            <span className="inline-block px-4 py-2 bg-amber-100 text-amber-700 rounded-full font-medium text-sm mb-6">
                                Our Mission
                            </span>
                            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                                Our Legacy: Healthy Snacking for Everyone
                            </h2>
                            <p className="text-lg text-gray-600 leading-relaxed mb-6">
                                At Wafer King, we believe that what you eat matters. That's why we've dedicated
                                ourselves to creating premium wafer biscuits that are not only delicious but also
                                nourishing for your body and mind.
                            </p>
                            <p className="text-lg text-gray-600 leading-relaxed">
                                Our Black Rice wafers are infused with powerful traditional herbs like <strong className="text-amber-600">Hibiscus</strong>,
                                <strong className="text-amber-600"> Avarampoo</strong>, <strong className="text-amber-600">Vallarai</strong>, and
                                <strong className="text-amber-600"> Makhana</strong> – each chosen for their unique health benefits and exceptional taste.
                            </p>
                        </div>
                    </div>
                </section>

                {/* Values Section - Warm Gradient */}
                <section className="py-20 bg-gradient-to-b from-white via-amber-50/30 to-orange-50/50">
                    <div className="container-custom">
                        <div className="text-center mb-12">
                            <span className="inline-block px-4 py-2 bg-amber-100 text-amber-700 rounded-full font-medium text-sm mb-6">
                                Our Values
                            </span>
                            <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-4">
                                What We Stand For
                            </h2>
                            <p className="text-gray-600 max-w-2xl mx-auto">
                                Our values guide everything we do, from sourcing ingredients to delivering to your doorstep.
                            </p>
                        </div>

                        <div className="grid md:grid-cols-3 gap-8">
                            {values.map((value, index) => (
                                <div key={index} className="bg-white/80 backdrop-blur-sm p-8 rounded-2xl shadow-lg text-center hover:shadow-xl transition-shadow border border-amber-100">
                                    <div className={`w-16 h-16 bg-gradient-to-br ${value.color} rounded-2xl flex items-center justify-center mx-auto mb-4`}>
                                        <value.icon className="w-8 h-8 text-white" />
                                    </div>
                                    <h3 className="font-bold text-xl text-gray-900 mb-1">{value.name}</h3>
                                    <p className="text-amber-600 text-sm font-medium mb-3">{value.role}</p>
                                    <p className="text-gray-600">{value.description}</p>
                                </div>
                            ))}
                        </div>
                    </div>
                </section>

                {/* The Journey Section - Warm Gradient */}
                <section className="py-20 bg-gradient-to-br from-amber-100/50 via-orange-50 to-amber-50">
                    <div className="container-custom">
                        <div className="grid lg:grid-cols-2 gap-12 items-center">
                            <div>
                                <span className="inline-block px-4 py-2 bg-amber-100 text-amber-700 rounded-full font-medium text-sm mb-6">
                                    The Journey
                                </span>
                                <h2 className="font-display text-3xl md:text-4xl font-bold text-gray-900 mb-6">
                                    From Kitchen to Your Doorstep
                                </h2>
                                <div className="space-y-4 text-gray-600">
                                    <p>
                                        🌾 <strong className="text-amber-700">Sourcing:</strong> We source the finest Black Rice from natural farms in South India.
                                    </p>
                                    <p>
                                        🌿 <strong className="text-amber-700">Infusion:</strong> Traditional herbs are carefully infused using time-tested methods.
                                    </p>
                                    <p>
                                        🏺 <strong className="text-amber-700">Crafting:</strong> Each wafer is handcrafted with attention to detail and quality.
                                    </p>
                                    <p>
                                        📦 <strong className="text-amber-700">Packing:</strong> Premium packaging ensures freshness reaches you intact.
                                    </p>
                                    <p>
                                        🚚 <strong className="text-amber-700">Delivery:</strong> Fast, reliable delivery to 5+ cities across India.
                                    </p>
                                </div>
                            </div>
                            <div className="rounded-3xl overflow-hidden shadow-xl border border-amber-200">
                                <img
                                    src="/images/journey-process.png"
                                    alt="Premium Quality Handcrafted Wafers"
                                    className="w-full h-full object-cover aspect-square"
                                />
                            </div>
                        </div>
                    </div>
                </section>

                {/* CTA Section */}
                <section className="py-20 bg-gradient-to-r from-stone-900 via-amber-950 to-stone-900 relative overflow-hidden">
                    <div className="absolute inset-0 bg-[radial-gradient(circle,rgba(217,119,6,0.1)_1px,transparent_1px)] bg-[size:20px_20px]" />
                    <div className="container-custom text-center relative z-10">
                        <h2 className="font-display text-3xl md:text-4xl font-bold text-white mb-6">
                            Ready to Try Our Healthy Snacks?
                        </h2>
                        <p className="text-stone-400 max-w-2xl mx-auto mb-8 text-lg">
                            Join thousands of health-conscious snackers who have made the switch to Wafer King.
                        </p>
                        <Link
                            to="/products"
                            className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-900 font-bold rounded-xl hover:from-amber-400 hover:to-yellow-400 transition-all duration-300 shadow-xl shadow-amber-500/30"
                        >
                            Shop Now
                            <ArrowRight className="ml-2 w-5 h-5" />
                        </Link>
                    </div>
                </section>
            </div>
        </>
    )
}
