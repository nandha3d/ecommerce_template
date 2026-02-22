import React from 'react';
import { Link } from 'react-router-dom';
import { Heart, ShoppingCart, Trash2 } from 'lucide-react';
import { useDispatch } from 'react-redux';
import { addToCart } from '../../../store/cartSlice';
import toast from 'react-hot-toast';
import { useGlobalization } from '../../../context/GlobalizationContext';

const WishlistPage: React.FC = () => {
    const dispatch = useDispatch();
    const { formatPrice } = useGlobalization();

    // Mock wishlist items
    const wishlistItems = [
        { id: 1, name: 'Whey Protein Isolate', price: 2499, image: '', category: 'Protein' },
        { id: 2, name: 'Pre-Workout Surge', price: 1299, image: '', category: 'Pre-Workout' },
        { id: 3, name: 'BCAA Recovery', price: 899, image: '', category: 'Recovery' },
    ];

    const handleAddToCart = (item: any) => {
        dispatch(addToCart({ id: item.id, name: item.name, price: item.price, image: item.image, quantity: 1 }));
        toast.success(`${item.name} added to cart`);
    };

    return (
        <div>
            <h2 style={{ fontSize: '1.5rem', fontWeight: 700, marginBottom: 'var(--space-xl)' }}>My Wishlist ({wishlistItems.length})</h2>
            {wishlistItems.length === 0 ? (
                <div style={{ textAlign: 'center', padding: 'var(--space-3xl)' }}>
                    <Heart size={60} style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-lg)' }} />
                    <h3>Your wishlist is empty</h3>
                    <p style={{ color: 'var(--text-dim)', marginBottom: 'var(--space-xl)' }}>Save items you love for later</p>
                    <Link to="/products" className="btn btn-primary">Browse Products</Link>
                </div>
            ) : (
                <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(250px, 1fr))', gap: 'var(--space-lg)' }}>
                    {wishlistItems.map((item) => (
                        <div key={item.id} className="card" style={{ overflow: 'hidden' }}>
                            <div style={{ height: 200, backgroundColor: 'var(--bg-card)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                                {item.image ? <img src={item.image} alt={item.name} style={{ width: '100%', height: '100%', objectFit: 'cover' }} /> : <Heart size={40} style={{ color: 'var(--text-dim)' }} />}
                            </div>
                            <div style={{ padding: 'var(--space-lg)' }}>
                                <p style={{ fontSize: '0.8rem', color: 'var(--primary)', fontWeight: 600, textTransform: 'uppercase', marginBottom: 'var(--space-xs)' }}>{item.category}</p>
                                <h3 style={{ fontWeight: 700, marginBottom: 'var(--space-sm)' }}>{item.name}</h3>
                                <p style={{ fontWeight: 700, color: 'var(--primary)', fontSize: '1.1rem', marginBottom: 'var(--space-md)' }}>{formatPrice(item.price)}</p>
                                <div style={{ display: 'flex', gap: 'var(--space-sm)' }}>
                                    <button className="btn btn-primary" onClick={() => handleAddToCart(item)} style={{ flex: 1, justifyContent: 'center', fontSize: '0.85rem' }}><ShoppingCart size={16} /> Add to Cart</button>
                                    <button className="btn-ghost" style={{ color: 'var(--error)', padding: 'var(--space-sm)' }}><Trash2 size={16} /></button>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
};

export default WishlistPage;
