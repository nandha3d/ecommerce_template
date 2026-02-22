import { useState } from 'react'
import { ChevronDown, HelpCircle } from 'lucide-react'
import { SEO, generateBreadcrumbSchema } from '../components/seo/SEO'

interface FAQItem {
    question: string
    answer: string
}

const faqs: FAQItem[] = [
    {
        question: 'What are Wafer King products made of?',
        answer: 'Our wafers are made from premium natural Black Rice sourced from South India, infused with traditional herbs like Hibiscus, Avarampoo, Vallarai, and Makhana. Each ingredient is carefully selected for its health benefits and taste.',
    },
    {
        question: 'Are your products suitable for vegetarians/vegans?',
        answer: 'Yes! All our Black Rice Wafers are 100% vegetarian and vegan-friendly. We use only plant-based ingredients in our recipes.',
    },
    {
        question: 'How should I store the wafers?',
        answer: 'Store your wafers in a cool, dry place away from direct sunlight. Once opened, keep them in an airtight container to maintain freshness and crispness.',
    },
    {
        question: 'What is the shelf life of your products?',
        answer: 'Our wafers have a shelf life of 6 months from the date of manufacture when stored properly. Please check the packaging for the exact expiry date.',
    },
    {
        question: 'Do you offer free delivery?',
        answer: 'Yes! We offer free delivery on all orders above ₹500 within India. Orders below ₹500 have a nominal delivery charge.',
    },
    {
        question: 'What payment methods do you accept?',
        answer: 'We accept all major payment methods including Credit/Debit Cards, UPI, Net Banking, and popular wallets like Paytm, PhonePe, and Google Pay through our secure Razorpay gateway.',
    },
    {
        question: 'Can I return or exchange products?',
        answer: 'We have a hassle-free return policy. If you receive damaged products or are unsatisfied with your order, please contact us within 7 days of delivery for a full refund or replacement.',
    },
    {
        question: 'How can I track my order?',
        answer: 'Once your order is shipped, you will receive an email and SMS with the tracking details. You can also track your order using the "Track Order" option on our website.',
    },
    {
        question: 'Are your products gluten-free?',
        answer: 'Yes, our Black Rice Wafers are naturally gluten-free as they are made from rice. However, please check individual product labels for any specific allergen information.',
    },
    {
        question: 'Do you ship internationally?',
        answer: 'Currently, we only deliver within India. We are working on expanding our delivery network and hope to ship internationally soon!',
    },
]

// Generate FAQ Schema for SEO
const generateFAQSchema = () => ({
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
        '@type': 'Question',
        name: faq.question,
        acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
        },
    })),
})

export default function FAQPage() {
    const [openIndex, setOpenIndex] = useState<number | null>(null)

    const toggleFAQ = (index: number) => {
        setOpenIndex(openIndex === index ? null : index)
    }

    return (
        <>
            <SEO
                title="Frequently Asked Questions"
                description="Find answers to common questions about Wafer King products, ordering, shipping, returns, and more. Get help with your queries."
                canonicalUrl="/faq"
                structuredData={{
                    '@context': 'https://schema.org',
                    '@graph': [
                        generateFAQSchema(),
                        generateBreadcrumbSchema([
                            { name: 'Home', url: '/' },
                            { name: 'FAQ', url: '/faq' },
                        ]),
                    ],
                }}
            />
            <div className="min-h-screen">
                {/* Hero Section */}
                <section className="pt-24 pb-16 bg-gradient-to-br from-stone-900 via-amber-950 to-stone-950 relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-96 h-96 bg-amber-500/10 rounded-full blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-64 h-64 bg-yellow-500/10 rounded-full blur-3xl" />

                    <div className="container-custom relative z-10">
                        <div className="max-w-3xl mx-auto text-center">
                            <span className="inline-block px-4 py-2 bg-amber-500/20 text-amber-400 rounded-full font-medium text-sm mb-6 border border-amber-500/30">
                                Help Center
                            </span>
                            <h1 className="font-display text-4xl md:text-5xl font-bold text-white mb-6">
                                Frequently Asked <span className="bg-gradient-to-r from-amber-400 via-yellow-400 to-amber-500 bg-clip-text text-transparent">Questions</span>
                            </h1>
                            <p className="text-lg text-stone-300">
                                Find answers to common questions about our products, ordering, shipping, and more.
                            </p>
                        </div>
                    </div>
                </section>

                {/* FAQ Section */}
                <section className="py-20 bg-stone-50">
                    <div className="container-custom">
                        <div className="max-w-3xl mx-auto">
                            <div className="space-y-4">
                                {faqs.map((faq, index) => (
                                    <div
                                        key={index}
                                        className="border border-amber-200 rounded-2xl overflow-hidden transition-all duration-300 hover:border-amber-400 bg-white"
                                    >
                                        <button
                                            onClick={() => toggleFAQ(index)}
                                            className="w-full px-6 py-5 flex items-center justify-between text-left bg-white hover:bg-amber-50/50 transition-colors"
                                        >
                                            <div className="flex items-center gap-4">
                                                <div className="w-10 h-10 bg-gradient-to-br from-amber-500 to-amber-700 rounded-xl flex items-center justify-center flex-shrink-0">
                                                    <HelpCircle className="w-5 h-5 text-white" />
                                                </div>
                                                <span className="font-semibold text-gray-900">{faq.question}</span>
                                            </div>
                                            <ChevronDown
                                                className={`w-5 h-5 text-amber-600 transition-transform duration-300 ${openIndex === index ? 'rotate-180' : ''
                                                    }`}
                                            />
                                        </button>
                                        <div
                                            className={`overflow-hidden transition-all duration-300 ${openIndex === index ? 'max-h-96' : 'max-h-0'
                                                }`}
                                        >
                                            <div className="px-6 pb-5 pt-2 pl-20 text-gray-600 leading-relaxed">
                                                {faq.answer}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </div>
                    </div>
                </section>

                {/* Contact CTA */}
                <section className="py-16 bg-white">
                    <div className="container-custom">
                        <div className="max-w-2xl mx-auto text-center">
                            <h2 className="font-display text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                                Still have questions?
                            </h2>
                            <p className="text-gray-600 mb-8">
                                Can't find the answer you're looking for? Please reach out to our friendly team.
                            </p>
                            <a
                                href="/contact"
                                className="inline-flex items-center px-8 py-4 bg-gradient-to-r from-amber-500 to-yellow-500 text-stone-900 font-bold rounded-xl hover:from-amber-400 hover:to-yellow-400 transition-all duration-300 shadow-lg shadow-amber-500/30"
                            >
                                Contact Support
                            </a>
                        </div>
                    </div>
                </section>
            </div>
        </>
    )
}
