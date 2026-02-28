import React, { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { adminService } from '../../../services/adminService';
import { useForm, useFieldArray } from 'react-hook-form';
import {
    ArrowLeft,
    Save,
    Trash2,
    X,
    Plus,
    Image as ImageIcon,
    Type,
    Layers,
    Search,
    CheckCircle2,
    ChevronRight,
    ChevronLeft,
    PlusCircle,
    FileText,
    Settings,
    Globe
} from 'lucide-react';
import { VariantBuilder } from '../components/variant-builder/VariantBuilder';
import { BrandCreateModal } from '../components/modals/BrandCreateModal';
import { CategoryFormModal } from '../components/modals/CategoryFormModal';
import { Button } from '../../../components/ui/Button';
import { toast } from 'react-hot-toast';

const STEPS = [
    { id: 'basic', title: 'Basic Info', icon: Type },
    { id: 'media', title: 'Media', icon: ImageIcon },
    { id: 'variants', title: 'Variants', icon: Layers },
    { id: 'addons', title: 'Add-Ons', icon: PlusCircle },
    { id: 'tabs', title: 'Additional Tabs', icon: FileText },
    { id: 'specs', title: 'Specifications', icon: Settings },
    { id: 'seo', title: 'SEO & Meta', icon: Globe },
];

const ProductCreate: React.FC = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const [activeStep, setActiveStep] = useState(0);
    const queryClient = useQueryClient();

    const { register, handleSubmit, control, setValue, reset, watch, formState: { errors } } = useForm({
        defaultValues: {
            name: '',
            slug: '',
            sku: '',
            price: '',
            sale_price: '',
            cost_price: '',
            stock_quantity: 100,
            stock_threshold: 10,
            description: '',
            short_description: '',
            category_ids: [],
            brand_id: '',
            tags: [],
            is_featured: false,
            is_bestseller: false,
            is_new: true,
            is_active: true,
            is_digital: false,
            is_downloadable: false,
            download_limit: null,
            download_expiry_days: null,
            weight: '',
            length: '',
            breadth: '',
            height: '',
            fssai_license: '',
            batch_no: '',
            manufacturing_date: '',
            expiry_date: '',
            origin_country: '',
            hs_code: '',
            is_returnable: true,
            return_policy_days: 30,
            images: [],
            video_link: '',
            variants: [],
            addon_groups: [],
            custom_tabs: [],
            specifications: [],
            seo_title: '',
            seo_description: '',
            og_title: '',
            og_description: '',
            og_image: '',
            twitter_title: '',
            twitter_description: '',
            twitter_image: '',
            include_in_sitemap: true,
            sitemap_priority: 0.5,
            sitemap_change_frequency: 'weekly'
        }
    });

    const { fields: variantFields, append: appendVariant, remove: removeVariant } = useFieldArray({
        control,
        name: "variants"
    });

    const { fields: addonFields, append: appendAddon, remove: removeAddon } = useFieldArray({
        control,
        name: "addon_groups"
    });

    const { fields: tabFields, append: appendTab, remove: removeTab } = useFieldArray({
        control,
        name: "custom_tabs"
    });

    const { fields: specificationFields, append: appendSpec, remove: removeSpec } = useFieldArray({
        control,
        name: "specifications"
    });

    // Fetch initial data for edit mode
    const { data: productData, isLoading: productLoading } = useQuery({
        queryKey: ['admin-product', id],
        queryFn: () => adminService.getProduct(id!),
        enabled: !!id,
    });

    useEffect(() => {
        if (productData?.data?.data) {
            // @ts-ignore
            reset(productData.data.data);
        } else if (productData?.data) {
            // @ts-ignore
            reset(productData.data);
        }
    }, [productData, reset]);

    // Fetch categories and brands
    const { data: categoriesData } = useQuery({
        queryKey: ['admin-categories'],
        queryFn: adminService.getCategories,
    });

    const { data: brandsData } = useQuery({
        queryKey: ['admin-brands'],
        queryFn: adminService.getBrands,
    });

    const [isBrandModalOpen, setIsBrandModalOpen] = useState(false);
    const [isCategoryModalOpen, setIsCategoryModalOpen] = useState(false);

    const categories = categoriesData?.data?.data || [];
    const brands = brandsData?.data?.data || [];

    useQuery({
        queryKey: ['admin-attributes'],
        queryFn: adminService.getAttributes,
    });

    const productName = watch('name');
    const baseSku = watch('sku');
    const currentVariants = watch('variants');

    // Helper to get full image URL
    const getFullImageUrl = (path: any) => {
        if (!path) return '';
        // If it's an object with a url property, extract it
        if (typeof path === 'object' && path.url) path = path.url;
        if (typeof path !== 'string') return '';
        if (path.startsWith('http')) return path;

        const info = import.meta.env.VITE_API_URL || 'http://localhost:8000/api/v1';
        // Extract base URL (e.g. http://localhost:8000)
        try {
            const url = new URL(info);
            const basePath = `${url.protocol}//${url.host}`;
            return `${basePath}${path.startsWith('/') ? '' : '/'}${path}`;
        } catch (e) {
            return `http://localhost:8000${path.startsWith('/') ? '' : '/'}${path}`;
        }
    };

    // Image Upload Handlers
    const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            const formData = new FormData();
            formData.append('image', file);
            try {
                const res = await adminService.uploadImage(formData);
                // Fix attempting to access url from different possible nesting levels
                let url = res.data?.data?.url || res.data?.url || res.data?.data?.[0]?.url;

                if (!url) {
                    console.error('Could not find URL in response', res.data);
                    toast.error('Upload successful but URL missing');
                    return;
                }

                // Ensure absolute URL
                url = getFullImageUrl(url);

                const currentImages = watch('images') || [];
                setValue('images', [...currentImages, url]);
                toast.success('Image uploaded successfully');
            } catch (error: any) {
                console.error('Upload failed', error);
                const errorMessage = error.response?.data?.message || error.message || 'Failed to upload image';
                toast.error(errorMessage);
            }
        }
    };

    const handleVariantImageUpload = async (file: File): Promise<string> => {
        const formData = new FormData();
        formData.append('image', file);
        try {
            const res = await adminService.uploadImage(formData);
            let url = res.data?.data?.url || res.data?.url || res.data?.data?.[0]?.url;
            if (!url) {
                console.error('Could not find URL in response', res.data);
                throw new Error('URL missing in response');
            }
            // Ensure absolute URL
            return getFullImageUrl(url);
        } catch (e) {
            console.error(e);
            throw e;
        }
    };

    const mutation = useMutation({
        mutationFn: async (data: any) => {
            // Clean data before submission
            const cleanData = {
                ...data,
                // Convert string numbers to actual numbers
                price: parseFloat(data.price) || 0,
                sale_price: data.sale_price ? parseFloat(data.sale_price) : null,
                cost_price: data.cost_price ? parseFloat(data.cost_price) : null,
                stock_quantity: parseInt(data.stock_quantity) || 0,
                stock_threshold: parseInt(data.stock_threshold) || 10,
                weight: data.weight ? parseFloat(data.weight) : null,
                length: data.length ? parseFloat(data.length) : null,
                breadth: data.breadth ? parseFloat(data.breadth) : null,
                height: data.height ? parseFloat(data.height) : null,

                // Ensure slug is generated if empty
                slug: data.slug || null, // Let backend handle generation

                // Clean empty arrays
                category_ids: data.category_ids?.filter(Boolean) || [],
                tags: data.tags?.filter(Boolean) || [],
                images: data.images?.filter(Boolean) || [],

                // Fix Validation: Variants IDs must be integer or null and numbers sanitization
                variants: data.variants?.map((v: any) => {
                    const vid = String(v.id);

                    // Sanitize numeric fields
                    const sanitized = {
                        ...v,
                        name: v.name || `${data.name} - ${v.sku}`,
                        price: parseFloat(v.price) || 0,
                        sale_price: v.sale_price ? parseFloat(v.sale_price) : null,
                        cost_price: v.cost_price ? parseFloat(v.cost_price) : null,
                        stock_quantity: parseInt(v.stock_quantity) || 0,
                        stock_threshold: parseInt(v.stock_threshold) || 10,
                        weight: v.weight ? parseFloat(v.weight) : null,
                        length: v.dimensions?.length ? parseFloat(v.dimensions.length) : null,
                        breadth: v.dimensions?.breadth ? parseFloat(v.dimensions.breadth) : null,
                        height: v.dimensions?.height ? parseFloat(v.dimensions.height) : null,
                        attributes: Array.isArray(v.attributes)
                            ? v.attributes.reduce((acc: any, attr: any) => {
                                if (attr.name) acc[attr.name] = attr.value;
                                return acc;
                            }, {})
                            : (v.attributes || {}),
                    };

                    // If ID is temporary/manual string, strip it so backend treats as new
                    if (vid.startsWith('manual-') || vid.startsWith('temp-') || vid.startsWith('dup-')) {
                        const { id, ...rest } = sanitized;
                        return rest;
                    }
                    return sanitized;
                }) || [],

                // Fix Validation: Specifications must be valid
                specifications: data.specifications?.filter((s: any) => s.section && s.section.trim() !== '') || [],

                // Fix Validation: Addon Groups options must be array
                addon_groups: data.addon_groups?.map((g: any) => ({
                    ...g,
                    options: g.options || []
                })) || [],

                // Ensure boolean values
                is_active: Boolean(data.is_active),
                is_featured: Boolean(data.is_featured),
                is_new: Boolean(data.is_new),
                is_bestseller: Boolean(data.is_bestseller),
                is_digital: Boolean(data.is_digital),
                is_downloadable: Boolean(data.is_downloadable),
                is_returnable: Boolean(data.is_returnable),
            };

            if (id) {
                return adminService.updateProduct(id, cleanData);
            }
            return adminService.createProduct(cleanData);
        },
        onSuccess: (response) => {
            queryClient.invalidateQueries({ queryKey: ['admin-products'] });
            toast.success(id ? 'Product updated successfully' : 'Product created successfully');
            navigate('/admin/products');
        },
        onError: (error: any) => {
            console.error('Submission failed from mutation:', error);
            const errorMessage = error.response?.data?.message || error.message || 'Failed to create product';

            if (error.response?.data?.errors) {
                const validationErrors = Object.entries(error.response.data.errors)
                    .map(([field, messages]) => `${field}: ${(messages as string[]).join(', ')}`)
                    .join('\n');
                toast.error(`Validation Failed:\n${validationErrors}`, { duration: 6000 });
            } else {
                toast.error(errorMessage);
            }
        }
    });

    const onSubmit = (data: any) => {
        mutation.mutate(data);
    };

    const nextStep = () => setActiveStep(s => Math.min(s + 1, STEPS.length - 1));
    const prevStep = () => setActiveStep(s => Math.max(s - 1, 0));

    if (id && productLoading) return <div className="flex-center" style={{ height: '400px' }}>Loading product...</div>;

    return (
        <div>
            <div className="flex-between" style={{ marginBottom: 'var(--space-xl)' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 'var(--space-md)' }}>
                    <Button variant="ghost" size="sm" onClick={() => navigate('/admin/products')}>
                        <ArrowLeft size={20} />
                    </Button>
                    <h1>{id ? 'Edit Product' : 'Create New Product'}</h1>
                </div>
                <Button
                    onClick={handleSubmit(onSubmit)}
                    isLoading={mutation.isPending}
                    leftIcon={!mutation.isPending && <Save size={18} />}
                >
                    {mutation.isPending ? 'Saving...' : 'Save Product'}
                </Button>
            </div>

            {/* Stepper */}
            <div className="tabs-nav">
                {STEPS.map((step, index) => (
                    <button
                        key={step.id}
                        type="button"
                        onClick={() => setActiveStep(index)}
                        className={`tab-btn ${index === activeStep ? 'active' : ''}`}
                    >
                        <step.icon size={18} />
                        {step.title}
                        {index < activeStep && <CheckCircle2 size={16} style={{ marginLeft: 'var(--space-xs)', color: 'var(--success)' }} />}
                    </button>
                ))}
            </div>

            {/* Form Content */}
            <div className="card" style={{ padding: 'var(--space-xl)' }}>
                <form onSubmit={handleSubmit(onSubmit)}>
                    {activeStep === 0 && (
                        <div className="product-form-step">
                            <div className="product-form-layout">
                                {/* ── Main Content (Left) ── */}
                                <div className="pf-main">
                                    {/* Product Identification */}
                                    <div className="form-section">
                                        <h3 className="section-title">Product Identification</h3>
                                        <div className="form-grid-3">
                                            <div className="form-group">
                                                <label>Product Name*</label>
                                                <input
                                                    {...register('name', { required: true, maxLength: 255 })}
                                                    className="form-input"
                                                    placeholder="Enter product name"
                                                />
                                                {errors.name && <span className="error-text">Name is required (max 255)</span>}
                                            </div>
                                            <div className="form-group">
                                                <label>SKU (Base)*</label>
                                                <input
                                                    {...register('sku', { required: true })}
                                                    className="form-input"
                                                    placeholder="e.g. WHEY-PRO-001"
                                                />
                                                {errors.sku && <span className="error-text">SKU is required</span>}
                                            </div>
                                            <div className="form-group">
                                                <label>Slug (URL)*</label>
                                                <input
                                                    {...register('slug', { required: true })}
                                                    className="form-input"
                                                    placeholder="product-url-slug"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Descriptions */}
                                    <div className="form-section">
                                        <h3 className="section-title">Descriptions</h3>
                                        <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                                            <label>Short Description (Max 500)</label>
                                            <textarea
                                                {...register('short_description', { maxLength: 500 })}
                                                rows={2}
                                                className="form-input resize-none"
                                                placeholder="Enter brief summary..."
                                            ></textarea>
                                        </div>
                                        <div className="form-group">
                                            <label>Full Description</label>
                                            <textarea
                                                {...register('description')}
                                                rows={5}
                                                className="form-input"
                                                placeholder="Enter detailed description..."
                                            ></textarea>
                                        </div>
                                    </div>

                                    {/* Pricing */}
                                    <div className="form-section">
                                        <h3 className="section-title">Pricing</h3>
                                        <div className="form-grid-3">
                                            <div className="form-group">
                                                <label>Base Price*</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    {...register('price', { required: true, min: 0 })}
                                                    className="form-input"
                                                    placeholder="0.00"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Sale Price</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    {...register('sale_price', { min: 0 })}
                                                    className="form-input"
                                                    placeholder="0.00"
                                                />
                                            </div>
                                            <div className="form-group">
                                                <label>Cost Price</label>
                                                <input
                                                    type="number"
                                                    step="0.01"
                                                    {...register('cost_price', { min: 0 })}
                                                    className="form-input"
                                                    placeholder="0.00"
                                                />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Shipping & Dimensions */}
                                    <div className="form-section">
                                        <h3 className="section-title">Shipping & Dimensions</h3>
                                        <div className="form-grid-4">
                                            <div className="form-group">
                                                <label>Weight</label>
                                                <input type="number" step="0.01" {...register('weight')} className="form-input" placeholder="kg/lbs" />
                                            </div>
                                            <div className="form-group">
                                                <label>Length</label>
                                                <input type="number" step="0.01" {...register('length')} className="form-input" placeholder="cm/in" />
                                            </div>
                                            <div className="form-group">
                                                <label>Width</label>
                                                <input type="number" step="0.01" {...register('breadth')} className="form-input" placeholder="cm/in" />
                                            </div>
                                            <div className="form-group">
                                                <label>Height</label>
                                                <input type="number" step="0.01" {...register('height')} className="form-input" placeholder="cm/in" />
                                            </div>
                                        </div>
                                    </div>

                                    {/* Compliance & Details */}
                                    <div className="form-section">
                                        <h3 className="section-title">Compliance & Details</h3>
                                        <div className="form-grid-3">
                                            <div className="form-group">
                                                <label>Origin Country</label>
                                                <input {...register('origin_country')} className="form-input" placeholder="e.g. US, IN" />
                                            </div>
                                            <div className="form-group">
                                                <label>HS Code</label>
                                                <input {...register('hs_code')} className="form-input" placeholder="Tariff code" />
                                            </div>
                                            <div className="form-group">
                                                <label>FSSAI / License</label>
                                                <input {...register('fssai_license')} className="form-input" placeholder="License No." />
                                            </div>
                                            <div className="form-group">
                                                <label>Batch No.</label>
                                                <input {...register('batch_no')} className="form-input" placeholder="Batch No." />
                                            </div>
                                            <div className="form-group">
                                                <label>Mfg Date</label>
                                                <input type="date" {...register('manufacturing_date')} className="form-input" />
                                            </div>
                                            <div className="form-group">
                                                <label>Expiry Date</label>
                                                <input type="date" {...register('expiry_date')} className="form-input" />
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* ── Sidebar (Right) ── */}
                                <div className="pf-sidebar">
                                    {/* Status */}
                                    <div className="form-section">
                                        <h3 className="section-title">Status & Policy</h3>
                                        <div className="sidebar-checkbox-grid">
                                            <label className="checkbox-item"><input type="checkbox" {...register('is_active')} /> Active</label>
                                            <label className="checkbox-item"><input type="checkbox" {...register('is_featured')} /> Featured</label>
                                            <label className="checkbox-item"><input type="checkbox" {...register('is_bestseller')} /> Bestseller</label>
                                            <label className="checkbox-item"><input type="checkbox" {...register('is_new')} /> New Arrival</label>
                                            <label className="checkbox-item"><input type="checkbox" {...register('is_returnable')} /> Returnable</label>
                                            <label className="checkbox-item"><input type="checkbox" {...register('is_digital')} /> Digital/Virtual</label>
                                        </div>
                                        <div className="form-group mt-3">
                                            <label>Return Policy Days</label>
                                            <input type="number" {...register('return_policy_days')} className="form-input" placeholder="e.g. 30" />
                                        </div>
                                    </div>

                                    {/* Brand */}
                                    <div className="form-section">
                                        <div className="flex-between mb-2">
                                            <h3 className="section-title mb-0">Brand</h3>
                                            <Button type="button" variant="ghost" size="sm" onClick={() => setIsBrandModalOpen(true)} className="text-primary hover:text-primary-hover p-0 h-auto">
                                                <Plus size={14} className="mr-1" /> Add New
                                            </Button>
                                        </div>
                                        <select {...register('brand_id')} className="form-input">
                                            <option value="">Select Brand</option>
                                            {brands.map((brand: any) => (
                                                <option key={brand.id} value={brand.id}>{brand.name}</option>
                                            ))}
                                        </select>
                                    </div>

                                    {/* Category */}
                                    <div className="form-section">
                                        <div className="flex-between mb-2">
                                            <h3 className="section-title mb-0">Category</h3>
                                            <Button type="button" variant="ghost" size="sm" onClick={() => setIsCategoryModalOpen(true)} className="text-primary hover:text-primary-hover p-0 h-auto">
                                                <Plus size={14} className="mr-1" /> Add New
                                            </Button>
                                        </div>
                                        <div className="card" style={{ maxHeight: '150px', overflowY: 'auto', padding: 'var(--space-sm)', background: 'var(--bg-sidebar)', border: '1px solid var(--border)' }}>
                                            {categories.map((cat: any) => (
                                                <label key={cat.id} className="checkbox-item" style={{ marginBottom: 'var(--space-xs)', display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '4px 8px', borderRadius: '4px' }}>
                                                    <input
                                                        type="checkbox"
                                                        value={cat.id}
                                                        checked={(watch('category_ids') || []).some((id: any) => String(id) === String(cat.id))}
                                                        onChange={(e) => {
                                                            const current = watch('category_ids') || [];
                                                            const val = cat.id;
                                                            if (e.target.checked) {
                                                                setValue('category_ids', [...current, val]);
                                                            } else {
                                                                setValue('category_ids', current.filter((id: any) => String(id) !== String(val)));
                                                            }
                                                        }}
                                                    />
                                                    <span style={{ marginLeft: '10px', fontSize: '0.9rem' }}>{cat.name}</span>
                                                </label>
                                            ))}
                                            {categories.length === 0 && <span className="text-muted p-2" style={{ fontSize: '0.85rem' }}>No categories found</span>}
                                        </div>
                                    </div>

                                    {/* Inventory */}
                                    <div className="form-section">
                                        <h3 className="section-title">Inventory</h3>
                                        <div className="form-group" style={{ marginBottom: 'var(--space-md)' }}>
                                            <label>Stock Quantity</label>
                                            <input type="number" {...register('stock_quantity')} className="form-input" />
                                        </div>
                                        <div className="form-group">
                                            <label>Low Stock Alert</label>
                                            <input type="number" {...register('stock_threshold')} className="form-input" />
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {activeStep === 1 && (
                        <div className="product-form-step">
                            <div className="form-section">
                                <h3 className="section-title"><ImageIcon size={20} /> Product Media</h3>
                                <div className="media-upload-zone card" style={{ height: '200px', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', border: '2px dashed var(--border-strong)', background: 'hsla(var(--primary-h), var(--primary-s), var(--primary-l), 0.02)' }}>
                                    <ImageIcon size={48} className="text-muted" />
                                    <p className="mt-2 text-muted">Drag and drop images here, or browse files</p>
                                    <div style={{ position: 'relative' }}>
                                        <Button type="button" variant="secondary" className="mt-4" onClick={() => document.getElementById('main-image-upload')?.click()}>
                                            Choose Files
                                        </Button>
                                        <input
                                            id="main-image-upload"
                                            type="file"
                                            hidden
                                            onChange={handleImageUpload}
                                            accept="image/*"
                                        />
                                    </div>
                                    <div style={{ marginTop: 'var(--space-md)', display: 'flex', gap: 'var(--space-sm)', flexWrap: 'wrap', justifyContent: 'center' }}>
                                        {(watch('images') || []).map((img: string, i: number) => (
                                            <div key={i} style={{ position: 'relative', width: '80px', height: '80px', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)', background: 'var(--bg-surface)' }}>
                                                <img src={getFullImageUrl(img)} alt={`Product ${i}`} style={{ width: '100%', height: '100%', objectFit: 'cover', borderRadius: 'var(--radius-sm)' }} />
                                                <button
                                                    type="button"
                                                    style={{
                                                        position: 'absolute',
                                                        top: '-8px',
                                                        right: '-8px',
                                                        backgroundColor: 'var(--error)',
                                                        color: 'white',
                                                        borderRadius: '50%',
                                                        width: '20px',
                                                        height: '20px',
                                                        display: 'flex',
                                                        alignItems: 'center',
                                                        justifyContent: 'center',
                                                        border: '2px solid var(--bg-surface)',
                                                        cursor: 'pointer',
                                                        boxShadow: 'var(--shadow-sm)',
                                                        zIndex: 2
                                                    }}
                                                    onClick={() => {
                                                        const current = watch('images') || [];
                                                        setValue('images', current.filter((_, idx) => idx !== i));
                                                    }}
                                                >
                                                    <X size={12} />
                                                </button>
                                            </div>
                                        ))}
                                    </div>
                                </div>
                                <div className="form-group mt-6">
                                    <label>Product Video (YouTube/Vimeo URL)</label>
                                    <input
                                        {...register('video_link')}
                                        className="form-input"
                                        placeholder="https://www.youtube.com/watch?v=..."
                                    />
                                </div>
                            </div>
                        </div>
                    )}

                    {activeStep === 2 && (
                        <div className="product-form-step">
                            <div className="form-section">
                                <h3 className="section-title"><Layers size={20} /> Product Variants</h3>
                                <VariantBuilder
                                    productId={id || 'new'}
                                    productName={productName || 'New Product'}
                                    baseSku={baseSku || 'SKU'}
                                    initialVariants={currentVariants}
                                    onGenerate={(variants) => setValue('variants', variants)}
                                    onImageUpload={handleVariantImageUpload}
                                />
                            </div>
                        </div>
                    )}

                    {activeStep === 3 && (
                        <div className="product-form-step">
                            <div className="form-section">
                                <div className="flex-between mb-6">
                                    <h3 className="section-title" style={{ marginBottom: 0 }}><PlusCircle size={20} /> Product Add-Ons</h3>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => appendAddon({ name: '', selection_type: 'multiple', is_required: false, options: [] })}
                                        leftIcon={<PlusCircle size={16} />}
                                    >
                                        Add Group
                                    </Button>
                                </div>

                                <div className="flex-column" style={{ gap: 'var(--space-md)' }}>
                                    {addonFields.map((field, index) => (
                                        <div key={field.id} className="card" style={{ padding: 'var(--space-md)' }}>
                                            <div className="flex-between mb-4">
                                                <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: 'var(--space-md)', flex: 1, marginRight: 'var(--space-md)' }}>
                                                    <div className="form-group">
                                                        <label>Group Name</label>
                                                        <input {...register(`addon_groups.${index}.name`)} className="form-input" placeholder="e.g. Extra Toppings" />
                                                    </div>
                                                    <div className="form-group">
                                                        <label>Selection Type</label>
                                                        <select {...register(`addon_groups.${index}.selection_type`)} className="form-input">
                                                            <option value="single">Single (Radio)</option>
                                                            <option value="multiple">Multiple (Checkbox)</option>
                                                        </select>
                                                    </div>
                                                    <div className="form-group flex-center" style={{ paddingTop: '28px' }}>
                                                        <label className="checkbox-item">
                                                            <input type="checkbox" {...register(`addon_groups.${index}.is_required`)} /> Required
                                                        </label>
                                                    </div>
                                                </div>
                                                <Button type="button" variant="ghost" size="sm" onClick={() => removeAddon(index)} style={{ color: 'var(--error)' }}>
                                                    <Trash2 size={18} />
                                                </Button>
                                            </div>
                                            <div style={{ marginTop: 'var(--space-sm)', padding: 'var(--space-sm)', background: 'var(--bg-sidebar)', borderRadius: 'var(--radius-sm)', border: '1px solid var(--border)' }}>
                                                <div className="flex-between mb-2" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 'var(--space-xs)' }}>
                                                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Options</label>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            const current = watch(`addon_groups.${index}.options`) || [];
                                                            setValue(`addon_groups.${index}.options`, [...current, { name: '', price: 0 }]);
                                                        }}
                                                        style={{ height: 'auto', padding: '2px 8px', fontSize: '0.75rem' }}
                                                        leftIcon={<Plus size={12} />}
                                                    >
                                                        Add Option
                                                    </Button>
                                                </div>
                                                <div className="flex-column" style={{ gap: 'var(--space-xs)' }}>
                                                    {(watch(`addon_groups.${index}.options`) || []).map((_: any, optIndex: number) => (
                                                        <div key={optIndex} style={{ display: 'grid', gridTemplateColumns: '1fr 120px auto', gap: 'var(--space-sm)', alignItems: 'center' }}>
                                                            <input
                                                                {...register(`addon_groups.${index}.options.${optIndex}.name`)}
                                                                className="form-input"
                                                                placeholder="Option Name (e.g. Cheese)"
                                                                style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                                            />
                                                            <div style={{ position: 'relative' }}>
                                                                <span style={{ position: 'absolute', left: '8px', top: '50%', transform: 'translateY(-50%)', fontSize: '0.8rem', color: 'var(--text-muted)' }}>$</span>
                                                                <input
                                                                    type="number"
                                                                    step="0.01"
                                                                    {...register(`addon_groups.${index}.options.${optIndex}.price`)}
                                                                    className="form-input"
                                                                    placeholder="0.00"
                                                                    style={{ padding: '6px 10px 6px 20px', fontSize: '0.85rem' }}
                                                                />
                                                            </div>
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => {
                                                                    const current = watch(`addon_groups.${index}.options`) || [];
                                                                    setValue(`addon_groups.${index}.options`, current.filter((_: any, idx: number) => idx !== optIndex));
                                                                }}
                                                                style={{ color: 'var(--error)', padding: '6px' }}
                                                            >
                                                                <Trash2 size={14} />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                    {(watch(`addon_groups.${index}.options`) || []).length === 0 && (
                                                        <p className="text-muted text-center py-2" style={{ fontSize: '0.8rem' }}>No options added yet</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {addonFields.length === 0 && (
                                        <div className="card text-center py-12" style={{ background: 'transparent', border: '1px dashed var(--border)' }}>
                                            <p className="text-muted">No add-ons configured yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeStep === 4 && (
                        <div className="product-form-step">
                            <div className="form-section">
                                <div className="flex-between mb-6">
                                    <h3 className="section-title" style={{ marginBottom: 0 }}><FileText size={20} /> Additional Tabs</h3>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => appendTab({ title: '', content: '' })}
                                        leftIcon={<PlusCircle size={16} />}
                                    >
                                        Add New Tab
                                    </Button>
                                </div>
                                <div className="flex-column" style={{ gap: 'var(--space-md)' }}>
                                    {tabFields.map((field, index) => (
                                        <div key={field.id} className="card" style={{ padding: 'var(--space-md)' }}>
                                            <div className="flex-between mb-4">
                                                <div className="form-group" style={{ flex: 1, marginRight: 'var(--space-md)' }}>
                                                    <label>Tab Title</label>
                                                    <input {...register(`custom_tabs.${index}.title`)} className="form-input" placeholder="e.g. Usage Guide" />
                                                </div>
                                                <Button type="button" variant="ghost" size="sm" onClick={() => removeTab(index)} style={{ color: 'var(--error)' }}>
                                                    <Trash2 size={18} />
                                                </Button>
                                            </div>
                                            <div className="form-group">
                                                <label>Tab Content</label>
                                                <textarea {...register(`custom_tabs.${index}.content`)} rows={4} className="form-input" placeholder="HTML or Plain Text..." />
                                            </div>
                                        </div>
                                    ))}
                                    {tabFields.length === 0 && (
                                        <div className="card text-center py-12" style={{ background: 'transparent', border: '1px dashed var(--border)' }}>
                                            <p className="text-muted">No custom tabs added yet.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeStep === 5 && (
                        <div className="product-form-step">
                            <div className="form-section">
                                <div className="flex-between mb-6">
                                    <h3 className="section-title" style={{ marginBottom: 0 }}><Settings size={20} /> Technical Specifications</h3>
                                    <Button
                                        type="button"
                                        variant="secondary"
                                        size="sm"
                                        onClick={() => appendSpec({ section: '', properties: [] })}
                                        leftIcon={<PlusCircle size={16} />}
                                    >
                                        Add Section Heading
                                    </Button>
                                </div>

                                <div className="flex-column" style={{ gap: 'var(--space-md)' }}>
                                    {specificationFields.map((field, index) => (
                                        <div key={field.id} className="card" style={{ padding: 'var(--space-md)' }}>
                                            <div className="flex-between mb-4" style={{ background: 'var(--bg-sidebar)', padding: '8px 12px', borderRadius: '4px' }}>
                                                <input
                                                    {...register(`specifications.${index}.section`)}
                                                    className="form-input"
                                                    placeholder="Section Heading (e.g. Dimensions)"
                                                    style={{ border: 'none', background: 'transparent', fontWeight: 700, fontSize: '1rem' }}
                                                />
                                                <Button type="button" variant="ghost" size="sm" onClick={() => removeSpec(index)} style={{ color: 'var(--error)' }}>
                                                    <Trash2 size={16} />
                                                </Button>
                                            </div>

                                            <div style={{ padding: 'var(--space-sm)', background: 'var(--bg-sidebar)', borderRadius: 'var(--radius-sm)', marginTop: 'var(--space-xs)' }}>
                                                <div className="flex-between mb-2" style={{ borderBottom: '1px solid var(--border)', paddingBottom: 'var(--space-xs)' }}>
                                                    <label style={{ fontSize: '0.85rem', fontWeight: 600, color: 'var(--text-secondary)' }}>Properties</label>
                                                    <Button
                                                        type="button"
                                                        variant="ghost"
                                                        size="sm"
                                                        onClick={() => {
                                                            const current = watch(`specifications.${index}.properties`) || [];
                                                            setValue(`specifications.${index}.properties`, [...current, { key: '', value: '' }]);
                                                        }}
                                                        style={{ height: 'auto', padding: '2px 8px', fontSize: '0.75rem' }}
                                                        leftIcon={<Plus size={12} />}
                                                    >
                                                        Add Property
                                                    </Button>
                                                </div>
                                                <div className="flex-column" style={{ gap: 'var(--space-xs)' }}>
                                                    {(watch(`specifications.${index}.properties`) || []).map((_: any, propIndex: number) => (
                                                        <div key={propIndex} style={{ display: 'grid', gridTemplateColumns: '1fr 1.5fr auto', gap: 'var(--space-sm)', alignItems: 'center' }}>
                                                            <input
                                                                {...register(`specifications.${index}.properties.${propIndex}.key`)}
                                                                className="form-input"
                                                                placeholder="Property (e.g. Weight)"
                                                                style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                                            />
                                                            <input
                                                                {...register(`specifications.${index}.properties.${propIndex}.value`)}
                                                                className="form-input"
                                                                placeholder="Value (e.g. 500g)"
                                                                style={{ padding: '6px 10px', fontSize: '0.85rem' }}
                                                            />
                                                            <Button
                                                                type="button"
                                                                variant="ghost"
                                                                size="sm"
                                                                onClick={() => {
                                                                    const current = watch(`specifications.${index}.properties`) || [];
                                                                    setValue(`specifications.${index}.properties`, current.filter((_: any, idx: number) => idx !== propIndex));
                                                                }}
                                                                style={{ color: 'var(--error)', padding: '6px' }}
                                                            >
                                                                <Trash2 size={14} />
                                                            </Button>
                                                        </div>
                                                    ))}
                                                    {(watch(`specifications.${index}.properties`) || []).length === 0 && (
                                                        <p className="text-muted text-center py-2" style={{ fontSize: '0.8rem' }}>No properties added yet</p>
                                                    )}
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                    {specificationFields.length === 0 && (
                                        <div className="card text-center py-12" style={{ background: 'transparent', border: '1px dashed var(--border)' }}>
                                            <p className="text-muted">Create sections to organize technical product specs.</p>
                                        </div>
                                    )}
                                </div>
                            </div>
                        </div>
                    )}

                    {activeStep === 6 && (
                        <div className="product-form-step">
                            <div className="form-section">
                                <h3 className="section-title"><Search size={20} /> Search Engine Optimization</h3>
                                <div className="form-grid">
                                    <div className="form-group">
                                        <label>SEO Title</label>
                                        <input {...register('seo_title')} className="form-input" placeholder="Title for search results" />
                                    </div>
                                    <div className="form-group">
                                        <label>SEO Description</label>
                                        <textarea {...register('seo_description')} rows={3} className="form-input" placeholder="Meta description..." />
                                    </div>
                                </div>
                            </div>

                            <div className="form-section">
                                <h3 className="section-title"><Globe size={20} /> Social & Sitemap</h3>
                                <div className="form-grid-2 mb-6">
                                    <div className="form-group">
                                        <label>OpenGraph Title</label>
                                        <input {...register('og_title')} className="form-input" />
                                    </div>
                                    <div className="form-group">
                                        <label>Twitter Title</label>
                                        <input {...register('twitter_title')} className="form-input" />
                                    </div>
                                </div>
                                <div className="form-grid-3">
                                    <div className="checkbox-item" style={{ alignSelf: 'center' }}>
                                        <input type="checkbox" {...register('include_in_sitemap')} /> Include in Sitemap
                                    </div>
                                    <div className="form-group">
                                        <label>Sitemap Priority</label>
                                        <input type="number" step="0.1" {...register('sitemap_priority')} className="form-input" />
                                    </div>
                                    <div className="form-group">
                                        <label>Change Frequency</label>
                                        <select {...register('sitemap_change_frequency')} className="form-input">
                                            <option value="daily">Daily</option>
                                            <option value="weekly">Weekly</option>
                                            <option value="monthly">Monthly</option>
                                        </select>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Navigation Buttons */}
                    <div className="flex-between" style={{ marginTop: 'var(--space-xl)', paddingTop: 'var(--space-xl)', borderTop: '1px solid var(--border)' }}>
                        <Button
                            type="button"
                            variant="ghost"
                            onClick={prevStep}
                            disabled={activeStep === 0}
                            leftIcon={<ChevronLeft size={18} />}
                        >
                            Previous
                        </Button>
                        <Button
                            type="button"
                            onClick={activeStep === STEPS.length - 1 ? handleSubmit(onSubmit) : nextStep}
                            isLoading={activeStep === STEPS.length - 1 && mutation.isPending}
                        >
                            {activeStep === STEPS.length - 1 ? 'Finish & Save' : 'Next Step'}
                            {activeStep !== STEPS.length - 1 && <ChevronRight size={18} style={{ marginLeft: '8px' }} />}
                        </Button>
                    </div>
                </form>
            </div>
            {/* Modals */}
            <BrandCreateModal
                isOpen={isBrandModalOpen}
                onClose={() => setIsBrandModalOpen(false)}
                onSuccess={(newBrand) => {
                    setValue('brand_id', newBrand.id); // Auto-select created brand
                }}
            />
            <CategoryFormModal
                isOpen={isCategoryModalOpen}
                onClose={() => setIsCategoryModalOpen(false)}
                onSuccess={(newCategory) => {
                    // Append new category to current selection
                    const current = watch('category_ids') || [];
                    setValue('category_ids', [...current, newCategory.id]);
                }}
            />
        </div>
    );
};

export default ProductCreate;
