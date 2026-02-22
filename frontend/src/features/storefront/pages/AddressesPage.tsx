import React, { useState } from 'react';
import { Plus, Edit3, Trash2, MapPin, Check } from 'lucide-react';

interface Address {
    id: number;
    label: string;
    name: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    pincode: string;
    isDefault: boolean;
}

const AddressesPage: React.FC = () => {
    const [addresses, setAddresses] = useState<Address[]>([
        { id: 1, label: 'Home', name: 'John Doe', phone: '+91 98765 43210', address: '123 Main St, Apartment 4B', city: 'Chennai', state: 'Tamil Nadu', pincode: '600001', isDefault: true },
        { id: 2, label: 'Office', name: 'John Doe', phone: '+91 98765 43210', address: '456 Business Park, Floor 3', city: 'Chennai', state: 'Tamil Nadu', pincode: '600042', isDefault: false },
    ]);
    const [showForm, setShowForm] = useState(false);

    return (
        <div>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                <h2 style={{ fontSize: '1.5rem', fontWeight: 700 }}>My Addresses</h2>
                <button className="btn btn-primary" onClick={() => setShowForm(!showForm)} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-xs)' }}><Plus size={18} /> Add Address</button>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-lg)' }}>
                {addresses.map((addr) => (
                    <div key={addr.id} className="card" style={{ padding: 'var(--space-xl)', position: 'relative', border: addr.isDefault ? '2px solid var(--primary)' : undefined }}>
                        {addr.isDefault && <span style={{ position: 'absolute', top: 12, right: 12, background: 'var(--primary)', color: 'white', fontSize: '0.7rem', padding: '2px 8px', borderRadius: 'var(--radius-full)', fontWeight: 600 }}>Default</span>}
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)' }}>
                            <MapPin size={18} style={{ color: 'var(--primary)' }} />
                            <span style={{ fontWeight: 700 }}>{addr.label}</span>
                        </div>
                        <p style={{ fontWeight: 600, marginBottom: 'var(--space-xs)' }}>{addr.name}</p>
                        <p style={{ color: 'var(--text-dim)', fontSize: '0.9rem', lineHeight: 1.5, marginBottom: 'var(--space-sm)' }}>{addr.address}<br />{addr.city}, {addr.state} - {addr.pincode}</p>
                        <p style={{ fontSize: '0.85rem', color: 'var(--text-dim)' }}>Phone: {addr.phone}</p>
                        <div style={{ display: 'flex', gap: 'var(--space-sm)', marginTop: 'var(--space-lg)' }}>
                            <button className="btn-ghost" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 4 }}><Edit3 size={14} /> Edit</button>
                            {!addr.isDefault && <button className="btn-ghost" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 4, color: 'var(--error)' }}><Trash2 size={14} /> Delete</button>}
                            {!addr.isDefault && <button className="btn-ghost" style={{ fontSize: '0.85rem', display: 'flex', alignItems: 'center', gap: 4 }}><Check size={14} /> Set Default</button>}
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

export default AddressesPage;
