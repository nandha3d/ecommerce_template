import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import AccountLayout from '../components/AccountLayout';
import { addressService } from '../../../services/addressService';
import { MapPin, Plus, Edit2, Trash2, X, Star } from 'lucide-react';
import { toast } from 'react-hot-toast';
import api from '../../../services/api';

const AddressesPage: React.FC = () => {
    const queryClient = useQueryClient();

    const [isFormOpen, setIsFormOpen] = useState(false);
    const [editingId, setEditingId] = useState<number | null>(null);
    const [formData, setFormData] = useState({
        first_name: '', last_name: '', phone: '',
        address_line_1: '', address_line_2: '',
        city: '', state: '', pincode: '', country: 'IN',
        is_default: false
    });

    const { data: addressesData, isLoading } = useQuery({
        queryKey: ['addresses'],
        queryFn: () => addressService.getAddresses()
    });

    const addresses = addressesData?.data?.data || [];

    const { data: countriesData } = useQuery({
        queryKey: ['locations-countries'],
        queryFn: () => api.get('/settings/locations/countries').catch(() => ({ data: { data: [{ code: 'IN', name: 'India' }, { code: 'US', name: 'United States' }] } }))
    });
    const countries = countriesData?.data?.data || [{ code: 'IN', name: 'India' }, { code: 'US', name: 'United States' }]; // Fallback data

    const { data: statesData } = useQuery({
        queryKey: ['locations-states', formData.country],
        queryFn: () => api.get(`/settings/locations/states/${formData.country}`).catch(() => ({ data: { data: [] } })),
        enabled: !!formData.country
    });
    const states = statesData?.data?.data || [];

    const resetForm = () => {
        setFormData({
            first_name: '', last_name: '', phone: '',
            address_line_1: '', address_line_2: '',
            city: '', state: '', pincode: '', country: 'IN',
            is_default: false
        });
        setEditingId(null);
        setIsFormOpen(false);
    };

    const handleEdit = (addr: any) => {
        setFormData({
            first_name: addr.first_name, last_name: addr.last_name, phone: addr.phone,
            address_line_1: addr.address_line_1, address_line_2: addr.address_line_2 || '',
            city: addr.city, state: addr.state, pincode: addr.pincode, country: addr.country,
            is_default: addr.is_default
        });
        setEditingId(addr.id);
        setIsFormOpen(true);
        window.scrollTo({ top: 0, behavior: 'smooth' });
    };

    // Mutations
    const saveMutation = useMutation({
        mutationFn: () => editingId
            ? addressService.updateAddress(editingId, formData)
            : addressService.createAddress(formData),
        onSuccess: () => {
            toast.success(editingId ? 'Address updated' : 'Address added');
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
            resetForm();
        },
        onError: (err: any) => {
            toast.error(err.response?.data?.message || 'Failed to save address');
        }
    });

    const deleteMutation = useMutation({
        mutationFn: (id: number) => addressService.deleteAddress(id),
        onSuccess: () => {
            toast.success('Address deleted');
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
        onError: () => toast.error('Failed to delete address')
    });

    const setDefaultMutation = useMutation({
        mutationFn: (id: number) => addressService.setDefault(id),
        onSuccess: () => {
            toast.success('Default address updated');
            queryClient.invalidateQueries({ queryKey: ['addresses'] });
        },
        onError: () => toast.error('Failed to update default address')
    });

    const handleSubmit = (e: React.FormEvent) => {
        e.preventDefault();
        saveMutation.mutate();
    };

    return (
        <AccountLayout>
            <div style={{ padding: 'var(--space-md)' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-2xl)' }}>
                    <h2 style={{ fontSize: '2rem', fontWeight: 900, color: 'var(--text-main)', margin: 0 }}>My Addresses</h2>
                    {!isFormOpen && (
                        <button onClick={() => setIsFormOpen(true)} className="btn btn-primary" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <Plus size={18} /> Add Address
                        </button>
                    )}
                </div>

                {isFormOpen && (
                    <div className="card" style={{ marginBottom: 'var(--space-3xl)', border: '1px solid var(--border-strong)', padding: 'var(--space-2xl)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)' }}>
                            <h3 style={{ margin: 0, fontSize: '1.4rem', fontWeight: 800 }}>{editingId ? 'Edit Address' : 'Add New Address'}</h3>
                            <button onClick={resetForm} className="btn btn-ghost" style={{ padding: 'var(--space-sm)' }}><X size={20} /></button>
                        </div>

                        <form onSubmit={handleSubmit} style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 'var(--space-md)' }}>
                            <input className="input" placeholder="First Name" required value={formData.first_name} onChange={e => setFormData({ ...formData, first_name: e.target.value })} />
                            <input className="input" placeholder="Last Name" required value={formData.last_name} onChange={e => setFormData({ ...formData, last_name: e.target.value })} />
                            <input className="input" placeholder="Phone Number" required value={formData.phone} onChange={e => setFormData({ ...formData, phone: e.target.value })} style={{ gridColumn: '1 / -1' }} />

                            <input className="input" placeholder="Flat, House no., Building, Company, Apartment" required value={formData.address_line_1} onChange={e => setFormData({ ...formData, address_line_1: e.target.value })} style={{ gridColumn: '1 / -1' }} />
                            <input className="input" placeholder="Area, Street, Sector, Village (Optional)" value={formData.address_line_2} onChange={e => setFormData({ ...formData, address_line_2: e.target.value })} style={{ gridColumn: '1 / -1' }} />

                            <input className="input" placeholder="Town/City" required value={formData.city} onChange={e => setFormData({ ...formData, city: e.target.value })} />
                            <input className="input" placeholder="Pincode/ZIP" required value={formData.pincode} onChange={e => setFormData({ ...formData, pincode: e.target.value })} />

                            <select className="input" required value={formData.country} onChange={e => setFormData({ ...formData, country: e.target.value, state: '' })}>
                                {countries.map((c: any) => <option key={c.code} value={c.code}>{c.name}</option>)}
                            </select>

                            {states.length > 0 ? (
                                <select className="input" required value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })}>
                                    <option value="" disabled>Select State</option>
                                    {states.map((s: any) => <option key={s.code} value={s.code}>{s.name}</option>)}
                                </select>
                            ) : (
                                <input className="input" placeholder="State/Province" required value={formData.state} onChange={e => setFormData({ ...formData, state: e.target.value })} />
                            )}

                            <label style={{ gridColumn: '1 / -1', display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer', marginTop: 'var(--space-md)' }}>
                                <input type="checkbox" checked={formData.is_default} onChange={e => setFormData({ ...formData, is_default: e.target.checked })} style={{ width: 18, height: 18, accentColor: 'var(--primary)' }} />
                                <span style={{ fontWeight: 600, color: 'var(--text-main)' }}>Set as default address</span>
                            </label>

                            <div style={{ gridColumn: '1 / -1', display: 'flex', gap: 'var(--space-md)', marginTop: 'var(--space-xl)' }}>
                                <button type="submit" disabled={saveMutation.isLoading} className="btn btn-primary" style={{ padding: '0 var(--space-3xl)' }}>
                                    {saveMutation.isLoading ? 'Saving...' : 'Save Address'}
                                </button>
                                <button type="button" onClick={resetForm} className="btn btn-ghost">Cancel</button>
                            </div>
                        </form>
                    </div>
                )}

                {isLoading ? (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-xl)' }}>
                        {Array(3).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ height: 260 }} />)}
                    </div>
                ) : addresses.length === 0 ? (
                    <div className="card" style={{ textAlign: 'center', padding: 'var(--space-4xl)' }}>
                        <MapPin size={48} color="var(--text-muted)" style={{ margin: '0 auto var(--space-md) auto', opacity: 0.5 }} />
                        <h4 style={{ margin: '0 0 var(--space-sm) 0', fontSize: '1.2rem', color: 'var(--text-main)' }}>No saved addresses</h4>
                        <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-xl)' }}>You haven't added any delivery addresses yet.</p>
                        <button onClick={() => setIsFormOpen(true)} className="btn btn-outline">Add Address</button>
                    </div>
                ) : (
                    <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: 'var(--space-xl)' }}>
                        {addresses.map((address: any) => (
                            <div key={address.id} className="card" style={{
                                padding: 'var(--space-xl)',
                                position: 'relative',
                                border: address.is_default ? '2px solid var(--primary)' : '1px solid var(--border)',
                                background: address.is_default ? 'var(--bg-main)' : 'var(--bg-surface)'
                            }}>
                                {address.is_default && (
                                    <div style={{ position: 'absolute', top: 0, right: 0, background: 'var(--primary)', color: 'var(--text-on-primary)', padding: '4px 12px', fontSize: '0.75rem', fontWeight: 800, textTransform: 'uppercase', borderBottomLeftRadius: 'var(--radius-md)' }}>
                                        Default
                                    </div>
                                )}

                                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', marginBottom: 'var(--space-md)', color: 'var(--primary)', fontWeight: 700 }}>
                                    <MapPin size={20} />
                                    <span>{address.first_name} {address.last_name}</span>
                                </div>

                                <div style={{ color: 'var(--text-muted)', lineHeight: 1.6, marginBottom: 'var(--space-lg)', minHeight: 80 }}>
                                    {address.address_line_1}<br />
                                    {address.address_line_2 && <>{address.address_line_2}<br /></>}
                                    {address.city}, {address.state} {address.pincode}<br />
                                    {address.country}<br />
                                    📞 {address.phone}
                                </div>

                                <div style={{ display: 'flex', flexWrap: 'wrap', gap: 'var(--space-sm)', paddingTop: 'var(--space-md)', borderTop: '1px solid var(--border)' }}>
                                    <button onClick={() => handleEdit(address)} className="btn btn-ghost btn-sm" style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-main)' }}>
                                        <Edit2 size={14} /> Edit
                                    </button>
                                    <button
                                        onClick={() => { if (window.confirm('Delete this address?')) deleteMutation.mutate(address.id); }}
                                        className="btn btn-ghost btn-sm"
                                        style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--error)' }}
                                    >
                                        <Trash2 size={14} /> Delete
                                    </button>

                                    {!address.is_default && (
                                        <button
                                            onClick={() => setDefaultMutation.mutate(address.id)}
                                            className="btn btn-ghost btn-sm"
                                            style={{ display: 'flex', alignItems: 'center', gap: '4px', color: 'var(--text-muted)', marginLeft: 'auto' }}
                                        >
                                            <Star size={14} /> Set Default
                                        </button>
                                    )}
                                </div>
                            </div>
                        ))}
                    </div>
                )}
            </div>
        </AccountLayout>
    );
};

export default AddressesPage;
