import React, { useState, useEffect, useMemo } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useQuery } from '@tanstack/react-query';
import { storefrontService } from '../../../services/storefrontService';
import ProductCard from '../components/ProductCard';
import { Search, X, Filter } from 'lucide-react';
import { SORT_OPTIONS } from '../../../types/storefront';

const ProductCatalog: React.FC = () => {
    const [searchParams, setSearchParams] = useSearchParams();

    // Parse filters from URL
    const categoryFilter = searchParams.get('category') || '';
    const searchFilter = searchParams.get('search') || '';
    const brandsFilter = searchParams.getAll('brand[]');
    const minPrice = searchParams.get('min_price') || '';
    const maxPrice = searchParams.get('max_price') || '';
    const minRating = searchParams.get('min_rating') || '';
    const inStock = searchParams.get('in_stock') === '1';
    const activeSort = searchParams.get('sort') || 'newest';
    const page = parseInt(searchParams.get('page') || '1', 10);

    const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);

    // Filter Data API
    const { data: categoriesData } = useQuery({
        queryKey: ['storefront-categories'],
        queryFn: storefrontService.getCategories
    });
    const { data: brandsData } = useQuery({
        queryKey: ['storefront-brands'],
        queryFn: storefrontService.getBrands
    });

    const categories = categoriesData?.data?.data || [];
    const brands = brandsData?.data?.data || [];

    const currentFilters = useMemo(() => ({
        category: categoryFilter,
        search: searchFilter,
        brand_ids: brandsFilter,
        min_price: minPrice ? Number(minPrice) : undefined,
        max_price: maxPrice ? Number(maxPrice) : undefined,
        min_rating: minRating ? Number(minRating) : undefined,
        in_stock: inStock || undefined,
        sort: activeSort,
        page
    }), [categoryFilter, searchFilter, brandsFilter, minPrice, maxPrice, minRating, inStock, activeSort, page]);

    // Products API
    const { data: productsData, isLoading, isFetching } = useQuery({
        queryKey: ['storefront-products', currentFilters],
        queryFn: () => storefrontService.getProducts(currentFilters as any),
        keepPreviousData: true
    });

    const products = productsData?.data?.data || [];
    const meta = productsData?.data?.meta;

    const updateFilter = (key: string, value: string | null) => {
        const newParams = new URLSearchParams(searchParams);
        if (value === null || value === '') {
            newParams.delete(key);
        } else {
            newParams.set(key, value);
        }
        if (key !== 'page') newParams.set('page', '1'); // Reset page on filter change
        setSearchParams(newParams);
    };

    const toggleBrand = (brandId: string) => {
        const newParams = new URLSearchParams(searchParams);
        const currentBrands = newParams.getAll('brand[]');
        newParams.delete('brand[]');

        if (currentBrands.includes(brandId)) {
            currentBrands.filter(id => id !== brandId).forEach(id => newParams.append('brand[]', id));
        } else {
            [...currentBrands, brandId].forEach(id => newParams.append('brand[]', id));
        }
        newParams.set('page', '1');
        setSearchParams(newParams);
    };

    const clearAllFilters = () => {
        setSearchParams(new URLSearchParams());
    };

    const activeFilterCount = useMemo(() => {
        return (categoryFilter ? 1 : 0) + (searchFilter ? 1 : 0) + brandsFilter.length + (minPrice || maxPrice ? 1 : 0) + (minRating ? 1 : 0) + (inStock ? 1 : 0);
    }, [categoryFilter, searchFilter, brandsFilter, minPrice, maxPrice, minRating, inStock]);

    const handleSortChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        updateFilter('sort', e.target.value);
    };

    const FilterContent = () => (
        <>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-lg)' }}>
                <h3 style={{ margin: 0, fontSize: '1.2rem', fontWeight: 800 }}>Filters</h3>
                {activeFilterCount > 0 && (
                    <button onClick={clearAllFilters} style={{ background: 'none', border: 'none', color: 'var(--primary)', cursor: 'pointer', fontSize: '0.85rem', fontWeight: 600 }}>
                        Clear All
                    </button>
                )}
            </div>

            {/* Categories */}
            {categories.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: 'var(--space-sm)' }}>Categories</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                        <button
                            onClick={() => updateFilter('category', null)}
                            style={{
                                textAlign: 'left', background: 'none', border: 'none', padding: 'var(--space-xs) 0', cursor: 'pointer',
                                color: !categoryFilter ? 'var(--primary)' : 'var(--text-main)',
                                fontWeight: !categoryFilter ? 700 : 400
                            }}
                        >
                            All Categories
                        </button>
                        {categories.map((cat: any) => (
                            <button
                                key={cat.id}
                                onClick={() => updateFilter('category', cat.slug)}
                                style={{
                                    textAlign: 'left', background: categoryFilter === cat.slug ? 'var(--primary-light)' : 'none',
                                    border: 'none', padding: 'var(--space-xs) var(--space-sm)', cursor: 'pointer',
                                    color: categoryFilter === cat.slug ? 'var(--primary)' : 'var(--text-main)',
                                    fontWeight: categoryFilter === cat.slug ? 700 : 400,
                                    borderLeft: categoryFilter === cat.slug ? '3px solid var(--primary)' : '3px solid transparent',
                                    marginLeft: '-3px'
                                }}
                            >
                                {cat.name} {cat.products_count !== undefined && <span style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>({cat.products_count})</span>}
                            </button>
                        ))}
                    </div>
                </div>
            )}

            {/* Brands */}
            {brands.length > 0 && (
                <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                    <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: 'var(--space-sm)' }}>Brands</div>
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', maxHeight: '200px', overflowY: 'auto' }}>
                        {brands.map((brand: any) => (
                            <label key={brand.id} style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                                <input
                                    type="checkbox"
                                    checked={brandsFilter.includes(String(brand.id))}
                                    onChange={() => toggleBrand(String(brand.id))}
                                    style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
                                />
                                <span style={{ color: 'var(--text-main)' }}>{brand.name}</span>
                                {brand.products_count !== undefined && <span style={{ color: 'var(--text-muted)', fontSize: '0.8rem', marginLeft: 'auto' }}>({brand.products_count})</span>}
                            </label>
                        ))}
                    </div>
                </div>
            )}

            {/* Price Range */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: 'var(--space-sm)' }}>Price Range</div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                    <input
                        type="number"
                        placeholder="Min"
                        value={minPrice}
                        onChange={(e) => updateFilter('min_price', e.target.value)}
                        className="input"
                        style={{ width: '100%', padding: 'var(--space-sm)' }}
                    />
                    <span style={{ color: 'var(--text-muted)' }}>-</span>
                    <input
                        type="number"
                        placeholder="Max"
                        value={maxPrice}
                        onChange={(e) => updateFilter('max_price', e.target.value)}
                        className="input"
                        style={{ width: '100%', padding: 'var(--space-sm)' }}
                    />
                </div>
            </div>

            {/* Rating */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-md)', marginBottom: 'var(--space-lg)' }}>
                <div style={{ fontWeight: 700, color: 'var(--text-main)', marginBottom: 'var(--space-sm)' }}>Rating</div>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 'var(--space-xs)' }}>
                    {[4, 3, 2, 1].map((rating) => (
                        <button
                            key={rating}
                            onClick={() => updateFilter('min_rating', minRating === String(rating) ? null : String(rating))}
                            style={{
                                display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', background: 'none', border: 'none',
                                padding: 'var(--space-xs) 0', cursor: 'pointer',
                                color: minRating === String(rating) ? 'var(--primary)' : 'var(--text-main)'
                            }}
                        >
                            <div className="star-rating" style={{ display: 'flex' }}>
                                {[...Array(5)].map((_, i) => (
                                    <span key={i} style={{ color: i < rating ? '#fbbf24' : 'var(--border-strong)', fontSize: '1.2rem', lineHeight: 1 }}>★</span>
                                ))}
                            </div>
                            <span>& above</span>
                        </button>
                    ))}
                </div>
            </div>

            {/* In Stock */}
            <div style={{ borderTop: '1px solid var(--border)', paddingTop: 'var(--space-md)' }}>
                <label style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', cursor: 'pointer' }}>
                    <input
                        type="checkbox"
                        checked={inStock}
                        onChange={(e) => updateFilter('in_stock', e.target.checked ? '1' : null)}
                        style={{ accentColor: 'var(--primary)', width: 16, height: 16 }}
                    />
                    <span style={{ fontWeight: 700, color: 'var(--text-main)' }}>In Stock Only</span>
                </label>
            </div>
        </>
    );

    return (
        <div style={{ padding: 'var(--space-3xl) var(--space-2xl)', maxWidth: '1440px', margin: '0 auto' }}>
            {/* Active Filter Chips */}
            {activeFilterCount > 0 && (
                <div style={{ display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', marginBottom: 'var(--space-xl)' }}>
                    {categoryFilter && (
                        <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-full)', padding: 'var(--space-xs) var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', fontSize: '0.85rem', fontWeight: 600 }}>
                            Category: {categoryFilter}
                            <button onClick={() => updateFilter('category', null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={14} /></button>
                        </div>
                    )}
                    {searchFilter && (
                        <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-full)', padding: 'var(--space-xs) var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', fontSize: '0.85rem', fontWeight: 600 }}>
                            Search: "{searchFilter}"
                            <button onClick={() => updateFilter('search', null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={14} /></button>
                        </div>
                    )}
                    {inStock && (
                        <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-full)', padding: 'var(--space-xs) var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', fontSize: '0.85rem', fontWeight: 600 }}>
                            In Stock Only
                            <button onClick={() => updateFilter('in_stock', null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={14} /></button>
                        </div>
                    )}
                    {(minPrice || maxPrice) && (
                        <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-full)', padding: 'var(--space-xs) var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', fontSize: '0.85rem', fontWeight: 600 }}>
                            Price: {minPrice || '0'} - {maxPrice || 'Any'}
                            <button onClick={() => { updateFilter('min_price', null); updateFilter('max_price', null); }} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={14} /></button>
                        </div>
                    )}
                    {minRating && (
                        <div style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-full)', padding: 'var(--space-xs) var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', fontSize: '0.85rem', fontWeight: 600 }}>
                            {minRating}★ & Up
                            <button onClick={() => updateFilter('min_rating', null)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={14} /></button>
                        </div>
                    )}
                    {brandsFilter.map(brandId => (
                        <div key={brandId} style={{ background: 'var(--primary-light)', color: 'var(--primary)', border: '1px solid var(--primary)', borderRadius: 'var(--radius-full)', padding: 'var(--space-xs) var(--space-md)', display: 'flex', alignItems: 'center', gap: 'var(--space-xs)', fontSize: '0.85rem', fontWeight: 600 }}>
                            Brand ID: {brandId}
                            <button onClick={() => toggleBrand(brandId)} style={{ background: 'none', border: 'none', color: 'inherit', cursor: 'pointer', padding: 0, display: 'flex' }}><X size={14} /></button>
                        </div>
                    ))}
                    <button onClick={clearAllFilters} className="btn btn-ghost btn-sm" style={{ color: 'var(--text-muted)' }}>Clear All</button>
                </div>
            )}

            <div style={{ display: 'flex', gap: 'var(--space-2xl)', alignItems: 'flex-start' }}>
                {/* Desktop Sidebar */}
                <aside className="filter-sidebar" style={{ width: 280, flexShrink: 0, background: 'var(--bg-surface)', borderRight: '1px solid var(--border)', paddingRight: 'var(--space-xl)', position: 'sticky', top: '100px' }}>
                    <FilterContent />
                </aside>

                {/* Mobile Filter Button */}
                <div style={{ display: 'none' }} className="mobile-filter-btn-container">
                    <button onClick={() => setIsMobileFiltersOpen(true)} className="btn btn-outline" style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)', width: '100%', marginBottom: 'var(--space-xl)' }}>
                        <Filter size={20} /> Filters {activeFilterCount > 0 && `(${activeFilterCount})`}
                    </button>
                </div>

                {/* Mobile Filters Drawer */}
                {isMobileFiltersOpen && (
                    <>
                        <div className="mobile-drawer-overlay" onClick={() => setIsMobileFiltersOpen(false)} style={{ zIndex: 1000 }} />
                        <div className="mobile-drawer" style={{ zIndex: 1001, padding: 'var(--space-xl)', overflowY: 'auto' }}>
                            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: 'var(--space-lg)' }}>
                                <button onClick={() => setIsMobileFiltersOpen(false)} className="btn btn-ghost" style={{ padding: 'var(--space-sm)' }}>
                                    <X size={24} />
                                </button>
                            </div>
                            <FilterContent />
                            <div style={{ position: 'sticky', bottom: 0, background: 'var(--bg-surface)', padding: 'var(--space-xl) 0 0 0', marginTop: 'var(--space-xl)', borderTop: '1px solid var(--border)' }}>
                                <button onClick={() => setIsMobileFiltersOpen(false)} className="btn btn-primary" style={{ width: '100%' }}>View Results</button>
                            </div>
                        </div>
                    </>
                )}

                {/* Main Content */}
                <div style={{ flex: 1, minWidth: 0 }}>
                    {/* Top Bar */}
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 'var(--space-xl)', flexWrap: 'wrap', gap: 'var(--space-md)' }}>
                        <div style={{ color: 'var(--text-muted)', fontWeight: 500 }}>
                            {isLoading ? 'Loading...' : `${meta?.total || 0} products`}
                        </div>
                        <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-sm)' }}>
                            <span style={{ color: 'var(--text-muted)', fontSize: '0.9rem' }}>Sort by:</span>
                            <select className="input" value={activeSort} onChange={handleSortChange} style={{ padding: 'var(--space-sm)', borderRadius: 'var(--radius-md)', minWidth: 150 }}>
                                {SORT_OPTIONS.map(opt => (
                                    <option key={opt.value} value={opt.value}>{opt.label}</option>
                                ))}
                            </select>
                        </div>
                    </div>

                    {/* Product Grid */}
                    {isLoading ? (
                        <div className="product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--space-2xl)' }}>
                            {Array(12).fill(0).map((_, i) => <div key={i} className="skeleton-card" style={{ height: 420 }} />)}
                        </div>
                    ) : products.length === 0 ? (
                        <div style={{ textAlign: 'center', padding: 'var(--space-4xl)', background: 'var(--bg-surface)', borderRadius: 'var(--radius-lg)', border: '1px solid var(--border)' }}>
                            <Search size={64} color="var(--text-muted)" style={{ margin: '0 auto var(--space-lg) auto', opacity: 0.5 }} />
                            <h3 style={{ fontSize: '1.5rem', fontWeight: 700, color: 'var(--text-main)', marginBottom: 'var(--space-sm)' }}>No products found</h3>
                            <p style={{ color: 'var(--text-muted)', marginBottom: 'var(--space-xl)' }}>Try adjusting your filters or search query to find what you're looking for.</p>
                            <button onClick={clearAllFilters} className="btn btn-outline">Clear All Filters</button>
                        </div>
                    ) : (
                        <div className="product-grid" style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(260px, 1fr))', gap: 'var(--space-2xl)' }}>
                            {products.map((p: any) => <ProductCard key={p.id} product={p} />)}
                        </div>
                    )}

                    {/* Pagination */}
                    {meta && meta.last_page > 1 && (
                        <div style={{ display: 'flex', justifyContent: 'center', gap: 'var(--space-sm)', marginTop: 'var(--space-3xl)' }}>
                            <button
                                onClick={() => updateFilter('page', String(page - 1))}
                                disabled={page === 1}
                                className="btn btn-ghost"
                                style={{ color: page === 1 ? 'var(--text-muted)' : 'var(--text-main)' }}
                            >
                                Prev
                            </button>

                            {[...Array(meta.last_page)].map((_, i) => {
                                const pageNum = i + 1;
                                // Simple logic to show limited pages
                                if (pageNum === 1 || pageNum === meta.last_page || Math.abs(pageNum - page) <= 2) {
                                    return (
                                        <button
                                            key={pageNum}
                                            onClick={() => updateFilter('page', String(pageNum))}
                                            className={pageNum === page ? "btn btn-primary" : "btn btn-ghost"}
                                            style={{
                                                width: 40, height: 40, padding: 0, display: 'flex', alignItems: 'center', justifyContent: 'center',
                                                borderRadius: 'var(--radius-sm)'
                                            }}
                                        >
                                            {pageNum}
                                        </button>
                                    );
                                }
                                if (Math.abs(pageNum - page) === 3) {
                                    return <span key={pageNum} style={{ display: 'flex', alignItems: 'center', color: 'var(--text-muted)' }}>...</span>;
                                }
                                return null;
                            })}

                            <button
                                onClick={() => updateFilter('page', String(page + 1))}
                                disabled={page === meta.last_page}
                                className="btn btn-ghost"
                                style={{ color: page === meta.last_page ? 'var(--text-muted)' : 'var(--text-main)' }}
                            >
                                Next
                            </button>
                        </div>
                    )}
                </div>
            </div>

            <style>{`
                @media (max-width: 1024px) {
                    .filter-sidebar { display: none !important; }
                    .mobile-filter-btn-container { display: block !important; }
                }
            `}</style>
        </div>
    );
};

export default ProductCatalog;
