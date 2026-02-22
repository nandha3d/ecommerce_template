import { useState } from 'react'
import { Mail, Phone, MapPin, Send, Clock, MessageSquare } from 'lucide-react'
import toast from 'react-hot-toast'
import { SEO, generateBreadcrumbSchema } from '../components/seo/SEO'

export default function ContactPage() {
    const [formData, setFormData] = useState({
        name: '',
        email: '',
        phone: '',
        subject: '',
        message: '',
    })
    const [isSubmitting, setIsSubmitting] = useState(false)

    const handleSubmit = async (e: React.FormEvent) => {
        e.preventDefault()
        setIsSubmitting(true)

        // Simulate form submission
        await new Promise(resolve => setTimeout(resolve, 1000))

        toast.success('Message sent successfully! We\'ll get back to you soon.', {
            duration: 4000,
            style: {
                borderRadius: '12px',
                background: '#D4AF37',
                color: '#1c1917',
            },
        })

        setFormData({ name: '', email: '', phone: '', subject: '', message: '' })
        setIsSubmitting(false)
    }

    const contactInfo = [
        {
            icon: Mail,
            title: 'Email Us',
            value: 'support@waferking.com',
            description: 'We reply within 24 hours',
        },
        {
            icon: Phone,
            title: 'Call Us',
            value: '+91 63853 55977',
            description: 'Mon-Sat, 9AM to 6PM',
        },
        {
            icon: MapPin,
            title: 'Visit Us',
            value: '257/2, Sempampalayam, Erode',
            description: 'Near Turmeric Cluster, Nasiyanur Main Road, TamilNadu 638107',
        },
    ]

    return (
        <>
            <SEO
                title="Contact Us"
                description="Get in touch with Wafer King. Reach us via email, phone, or visit our location in Erode, Tamil Nadu. We'd love to hear from you!"
                canonicalUrl="/contact"
                structuredData={generateBreadcrumbSchema([
                    { name: 'Home', url: '/' },
                    { name: 'Contact Us', url: '/contact' },
                ])}
            />
            <div className="min-h-screen">
                {/* Hero Section */}
                <section className="pt-24 pb-16 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950">
                    <div className="container-custom">
                        <div className="max-w-3xl mx-auto text-center">
                            <span className="inline-block px-4 py-2 bg-amber-500/20 text-amber-400 rounded-full font-medium text-sm mb-6 border border-amber-500/30">
                                Get in Touch
                            </span>
                            <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-6">
                                We'd Love to <span className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 bg-clip-text text-transparent">Hear From You</span>
                            </h1>
                            <p className="text-lg text-stone-300">
                                Have questions about our products? Need help with an order?
                                Or just want to say hello? We're here to help!
                            </p>
                        </div>
                    </div>
                </section>

                {/* Contact Form & Info */}
                <section className="py-20 bg-stone-50">
                    <div className="container-custom">
                        <div className="grid lg:grid-cols-3 gap-12">
                            {/* Contact Info */}
                            <div className="space-y-6">
                                <h2 className="font-display text-2xl font-bold text-gray-900 mb-6">
                                    Contact Information
                                </h2>

                                {contactInfo.map((info, index) => (
                                    <div key={index} className="flex gap-4 p-4 bg-white rounded-xl border border-amber-100 shadow-sm">
                                        <div className="w-12 h-12 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center flex-shrink-0">
                                            <info.icon className="w-6 h-6 text-white" />
                                        </div>
                                        <div>
                                            <h3 className="font-bold text-gray-900">{info.title}</h3>
                                            <p className="text-amber-600 font-medium">{info.value}</p>
                                            <p className="text-sm text-gray-500">{info.description}</p>
                                        </div>
                                    </div>
                                ))}

                                <div className="p-4 bg-amber-50 rounded-xl border border-amber-200">
                                    <div className="flex items-center gap-2 text-amber-700 mb-2">
                                        <Clock className="w-5 h-5" />
                                        <span className="font-bold">Business Hours</span>
                                    </div>
                                    <p className="text-gray-600">Monday - Saturday: 9:00 AM - 6:00 PM</p>
                                    <p className="text-gray-600">Sunday: Closed</p>
                                </div>
                            </div>

                            {/* Contact Form */}
                            <div className="lg:col-span-2">
                                <div className="bg-white p-8 rounded-2xl shadow-xl border border-amber-100">
                                    <div className="flex items-center gap-3 mb-6">
                                        <MessageSquare className="w-6 h-6 text-amber-600" />
                                        <h2 className="font-display text-2xl font-bold text-gray-900">
                                            Send us a Message
                                        </h2>
                                    </div>

                                    <form onSubmit={handleSubmit} className="space-y-6">
                                        <div className="grid md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Your Name *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.name}
                                                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                                                    placeholder="John Doe"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Email Address *
                                                </label>
                                                <input
                                                    type="email"
                                                    required
                                                    value={formData.email}
                                                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                                                    placeholder="john@example.com"
                                                />
                                            </div>
                                        </div>

                                        <div className="grid md:grid-cols-2 gap-6">
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Phone Number
                                                </label>
                                                <input
                                                    type="tel"
                                                    value={formData.phone}
                                                    onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                                                    placeholder="+91 98765 43210"
                                                />
                                            </div>
                                            <div>
                                                <label className="block text-sm font-medium text-gray-700 mb-2">
                                                    Subject *
                                                </label>
                                                <input
                                                    type="text"
                                                    required
                                                    value={formData.subject}
                                                    onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                                                    className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all"
                                                    placeholder="How can we help?"
                                                />
                                            </div>
                                        </div>

                                        <div>
                                            <label className="block text-sm font-medium text-gray-700 mb-2">
                                                Your Message *
                                            </label>
                                            <textarea
                                                required
                                                rows={5}
                                                value={formData.message}
                                                onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                                                className="w-full px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-amber-500 focus:border-transparent transition-all resize-none"
                                                placeholder="Tell us more about your inquiry..."
                                            />
                                        </div>

                                        <button
                                            type="submit"
                                            disabled={isSubmitting}
                                            className="w-full md:w-auto px-8 py-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-900 font-bold rounded-xl hover:from-amber-400 hover:to-yellow-400 transition-all duration-300 flex items-center justify-center gap-2 disabled:opacity-50 shadow-lg shadow-amber-500/30"
                                        >
                                            {isSubmitting ? (
                                                'Sending...'
                                            ) : (
                                                <>
                                                    Send Message
                                                    <Send className="w-5 h-5" />
                                                </>
                                            )}
                                        </button>
                                    </form>
                                </div>
                            </div>
                        </div>
                    </div>
                </section>
            </div>
        </>
    )
}
