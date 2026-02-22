import React, { useEffect, useState } from 'react';
import {
    Plus,
    Search,
    Filter,
    MoreVertical,
    Eye,
    Edit,
    Trash2,
    ExternalLink
} from 'lucide-react';
import { Button, Input, Card, Badge } from '../../../../components/ui';
import { productService } from '../../../../services/product.service';
import type { Product } from '../../../../types/product';
import { useGlobalization } from '../../../../context/GlobalizationContext';

export const ProductListPage: React.FC = () => {
    const [products, setProducts] = useState<Product[]>([]);
    const [loading, setLoading] = useState(true);
    const { formatPrice } = useGlobalization();

    useEffect(() => {
        const fetchProducts = async () => {
            try {
                const { data } = await productService.getProducts();
                setProducts(data);
            } catch (error) {
                console.error('Failed to fetch products:', error);
            } finally {
                setLoading(false);
            }
        };

        fetchProducts();
    }, []);

    return (
        <div className="space-y-6">
            <div className="flex items-center justify-between">
                <h1 className="text-2xl font-bold text-gray-900">Products</h1>
                <Button className="flex items-center space-x-2">
                    <Plus className="w-4 h-4" />
                    <span>Add Product</span>
                </Button>
            </div>

            <Card className="p-0 overflow-hidden">
                <div className="p-4 border-b border-gray-200 flex flex-col md:flex-row md:items-center space-y-4 md:space-y-0 md:space-x-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                        <Input className="pl-10" placeholder="Search products..." />
                    </div>
                    <div className="flex items-center space-x-2">
                        <Button variant="secondary" className="flex items-center space-x-2">
                            <Filter className="w-4 h-4" />
                            <span>Filters</span>
                        </Button>
                        <Button variant="secondary">Export</Button>
                    </div>
                </div>

                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-gray-50 border-b border-gray-200">
                            <tr>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Product</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Category</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Price</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Stock</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Status</th>
                                <th className="px-6 py-3 text-xs font-semibold text-gray-500 uppercase">Actions</th>
                            </tr>
                        </thead>
                        <tbody className="divide-y divide-gray-200">
                            {loading ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">Loading products...</td>
                                </tr>
                            ) : products.length === 0 ? (
                                <tr>
                                    <td colSpan={6} className="px-6 py-8 text-center text-gray-500">No products found.</td>
                                </tr>
                            ) : (
                                products.map((product) => (
                                    <tr key={product.id} className="hover:bg-gray-50 transition-colors">
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-3">
                                                <div className="w-12 h-12 bg-gray-100 rounded-lg flex items-center justify-center text-[10px] font-bold text-gray-400">
                                                    IMG
                                                </div>
                                                <div>
                                                    <p className="text-sm font-semibold text-gray-900">{product.name}</p>
                                                    <p className="text-xs text-gray-500">SKU: {product.slug}</p>
                                                </div>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm text-gray-600">Category Name</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <span className="text-sm font-semibold text-gray-900">{formatPrice(product.base_price)}</span>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex flex-col">
                                                <span className="text-sm text-gray-900">{product.stock_quantity} in stock</span>
                                                <span className="text-xs text-gray-500">{product.variants_count} variants</span>
                                            </div>
                                        </td>
                                        <td className="px-6 py-4">
                                            <Badge variant={product.status === 'active' ? 'success' : 'default'}>
                                                {product.status.toUpperCase()}
                                            </Badge>
                                        </td>
                                        <td className="px-6 py-4">
                                            <div className="flex items-center space-x-2">
                                                <button className="p-1 hover:bg-gray-100 rounded"><Eye className="w-4 h-4 text-gray-500" /></button>
                                                <button className="p-1 hover:bg-gray-100 rounded"><Edit className="w-4 h-4 text-gray-500" /></button>
                                                <button className="p-1 hover:bg-gray-100 rounded"><Trash2 className="w-4 h-4 text-red-500" /></button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </Card>
        </div>
    );
};
