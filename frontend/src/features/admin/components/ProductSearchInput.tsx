import React, { useState, useEffect, useRef } from 'react';
import { Search, Loader2, X, Package } from 'lucide-react';
import { adminService } from '../../../services/adminService';
import { useDebounce } from '@/hooks/useDebounce';
import { useGlobalization } from '../../../context/GlobalizationContext';

interface ProductSearchInputProps {
    onSelect: (product: any) => void;
    placeholder?: string;
    excludeIds?: number[];
    className?: string;
}

export const ProductSearchInput: React.FC<ProductSearchInputProps> = ({
    onSelect,
    placeholder = "Search products...",
    excludeIds = [],
    className = ""
}) => {
    const [query, setQuery] = useState('');
    const [results, setResults] = useState<any[]>([]);
    const [isLoading, setIsLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const debouncedQuery = useDebounce(query, 300);
    const wrapperRef = useRef<HTMLDivElement>(null);
    const { formatPrice } = useGlobalization();

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };
        document.addEventListener('mousedown', handleClickOutside);
        return () => document.removeEventListener('mousedown', handleClickOutside);
    }, []);

    useEffect(() => {
        const fetchProducts = async () => {
            if (!debouncedQuery || debouncedQuery.length < 2) {
                setResults([]);
                return;
            }

            setIsLoading(true);
            try {
                const response = await adminService.getProducts({ search: debouncedQuery, per_page: 5 });
                const products = response.data?.data || [];
                setResults(products.filter((p: any) => !excludeIds.includes(p.id)));
                setIsOpen(true);
            } catch (error) {
                console.error('Failed to fetch products:', error);
            } finally {
                setIsLoading(false);
            }
        };

        fetchProducts();
    }, [debouncedQuery, excludeIds]);

    const handleSelect = (product: any) => {
        onSelect(product);
        setQuery('');
        setResults([]);
        setIsOpen(false);
    };

    return (
        <div ref={wrapperRef} className={`relative ${className}`}>
            <div className="relative">
                <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-text-muted">
                    {isLoading ? <Loader2 size={18} className="animate-spin" /> : <Search size={18} />}
                </div>
                <input
                    type="text"
                    className="form-input pl-10 pr-10 w-full"
                    placeholder={placeholder}
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    onFocus={() => query.length >= 2 && results.length > 0 && setIsOpen(true)}
                />
                {query && (
                    <button
                        onClick={() => setQuery('')}
                        className="absolute inset-y-0 right-0 pr-3 flex items-center text-text-muted hover:text-text-main"
                    >
                        <X size={16} />
                    </button>
                )}
            </div>

            {isOpen && results.length > 0 && (
                <div className="absolute z-[var(--z-dropdown)] w-full mt-1 bg-surface border border-border rounded-lg shadow-xl overflow-hidden max-h-60 overflow-y-auto">
                    {results.map((product) => (
                        <button
                            key={product.id}
                            type="button"
                            className="w-full flex items-center gap-3 p-3 hover:bg-bg-main transition-colors border-b border-border last:border-0 text-left"
                            onClick={() => handleSelect(product)}
                        >
                            <div className="w-10 h-10 rounded border border-border overflow-hidden bg-bg-main flex-shrink-0">
                                {product.image ? (
                                    <img src={product.image} alt={product.name} className="w-full h-full object-cover" />
                                ) : (
                                    <div className="w-full h-full flex items-center justify-center text-text-muted">
                                        <Package size={20} />
                                    </div>
                                )}
                            </div>
                            <div className="flex-1 min-w-0">
                                <div className="text-sm font-medium text-text-main truncate">{product.name}</div>
                                <div className="text-xs text-text-muted truncate">{product.sku || 'No SKU'}</div>
                            </div>
                            <div className="text-sm font-semibold text-primary">
                                {formatPrice(product.sale_price || product.price)}
                            </div>
                        </button>
                    ))}
                </div>
            )}

            {isOpen && query.length >= 2 && !isLoading && results.length === 0 && (
                <div className="absolute z-[var(--z-dropdown)] w-full mt-1 bg-surface border border-border rounded-lg shadow-xl p-4 text-center text-text-muted text-sm italic">
                    No products found matching "{query}"
                </div>
            )}
        </div>
    );
};
