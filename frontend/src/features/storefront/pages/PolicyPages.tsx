import React from 'react';
import { Shield } from 'lucide-react';
import { useGlobalization } from '../../../context/GlobalizationContext';

const PolicyLayout: React.FC<{ title: string; children: (formatPrice: (val: number) => string, siteName: string) => React.ReactNode }> = ({ title, children }) => {
    const { formatPrice, site } = useGlobalization();
    return (
        <div style={{ maxWidth: '800px', margin: '0 auto', padding: 'var(--space-3xl) var(--space-xl)' }}>
            <Shield size={32} style={{ color: 'var(--primary)', marginBottom: 'var(--space-lg)' }} />
            <h1 style={{ fontSize: '2rem', fontWeight: 800, marginBottom: 'var(--space-md)' }}>{title}</h1>
            <p style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-2xl)' }}>Last updated: February 2026</p>
            {children(formatPrice, site.name)}
        </div>
    );
};

const PolicySection: React.FC<{ heading: string; content: string }> = ({ heading, content }) => (
    <div style={{ marginBottom: 'var(--space-2xl)' }}>
        <h2 style={{ fontSize: '1.3rem', fontWeight: 700, marginBottom: 'var(--space-md)' }}>{heading}</h2>
        <p style={{ color: 'var(--text-dim)', lineHeight: 1.8 }}>{content}</p>
    </div>
);

export const PrivacyPolicyPage: React.FC = () => (
    <PolicyLayout title="Privacy Policy">
        {(formatPrice, siteName) => (
            <>
                <PolicySection heading="Information We Collect" content={`We collect personal information you provide when creating an account on ${siteName}, placing orders, or contacting us. This includes your name, email, phone number, shipping address, and payment details.`} />
                <PolicySection heading="How We Use Your Information" content="Your information is used to process orders, send shipping notifications, improve our services, and communicate promotional offers (with your consent). We never sell your data to third parties." />
                <PolicySection heading="Data Security" content="We implement industry-standard encryption (SSL/TLS) for all data transmissions. Payment information is processed through PCI-DSS compliant payment gateways and is never stored on our servers." />
                <PolicySection heading="Cookies" content="We use cookies to enhance your browsing experience, remember your preferences, and analyze site traffic. You can manage cookie preferences through your browser settings." />
                <PolicySection heading="Your Rights" content="You have the right to access, update, or delete your personal information at any time through your account settings or by contacting our support team." />
            </>
        )}
    </PolicyLayout>
);

export const TermsPage: React.FC = () => (
    <PolicyLayout title="Terms & Conditions">
        {(formatPrice, siteName) => (
            <>
                <PolicySection heading="Acceptance of Terms" content={`By using the ${siteName} website and services, you agree to these terms. If you disagree with any part, please discontinue use immediately.`} />
                <PolicySection heading="Account Responsibilities" content="You are responsible for maintaining the confidentiality of your account credentials. You must be at least 18 years old to create an account." />
                <PolicySection heading="Product Information" content="We strive for accuracy in product descriptions and pricing. However, we reserve the right to correct any errors and update information without prior notice." />
                <PolicySection heading="Order Acceptance" content="We reserve the right to refuse or cancel any order for reasons including suspected fraud, product unavailability, or pricing errors." />
                <PolicySection heading="Intellectual Property" content={`All content on this website, including logos, images, and text, is the property of ${siteName} and cannot be reproduced without written permission.`} />
            </>
        )}
    </PolicyLayout>
);

export const RefundPolicyPage: React.FC = () => (
    <PolicyLayout title="Refund Policy">
        {(formatPrice) => (
            <>
                <PolicySection heading="Return Window" content="Products can be returned within 7 days of delivery. Items must be unopened, unused, and in their original packaging." />
                <PolicySection heading="Defective Products" content="Defective or damaged products can be returned within 30 days. We cover return shipping costs for defective items." />
                <PolicySection heading="Refund Process" content="Refunds are processed within 5-7 business days after we receive and inspect the returned product. The refund will be credited to your original payment method." />
                <PolicySection heading="Non-Returnable Items" content="Opened supplement containers, perishable items, and personalized products cannot be returned unless defective." />
                <PolicySection heading="Exchange Policy" content="We offer free exchanges for wrong size/flavor within the return window. Contact support to initiate an exchange." />
            </>
        )}
    </PolicyLayout>
);

export const ShippingPolicyPage: React.FC = () => (
    <PolicyLayout title="Shipping Policy">
        {(formatPrice) => (
            <>
                <PolicySection heading="Shipping Charges" content={`We offer FREE shipping on all orders above ${formatPrice(500)}. Orders below ${formatPrice(500)} incur a flat shipping fee of ${formatPrice(50)}.`} />
                <PolicySection heading="Delivery Timeframes" content="Standard delivery: 3-7 business days. Express delivery (metro cities): 1-3 business days. Remote areas may take 7-10 business days." />
                <PolicySection heading="Order Tracking" content="Once your order is shipped, you will receive a tracking number via email and SMS. You can track your order on our Track Order page." />
                <PolicySection heading="Cash on Delivery" content={`COD is available for orders between ${formatPrice(0)} - ${formatPrice(10000)}. An additional COD charge of ${formatPrice(40)} applies.`} />
                <PolicySection heading="International Shipping" content="We currently ship only within India. International shipping will be available soon." />
            </>
        )}
    </PolicyLayout>
);
