import React, { useState, useEffect } from 'react';
import { useQuery } from '@tanstack/react-query';
import { Plus, RefreshCw, AlertCircle, Layers, X } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import { adminService } from '../../../../services/adminService';
import type {
    GeneratedVariant,
    BuilderConfig,
    AttributeConfig,
    VariantAttribute,
    VariantDimensions
} from './types';
import VariantCard from './VariantCard';
import BulkActionsBar from './BulkActionsBar';
import DuplicateModal from './DuplicateModal';
import './VariantBuilder.css';

interface VariantBuilderProps {
    productId: string;
    productName: string;
    baseSku: string;
    onGenerate?: (variants: GeneratedVariant[]) => void;
    initialVariants?: GeneratedVariant[];
    onImageUpload: (file: File) => Promise<string>;
}

class VariantBuilderErrorBoundary extends React.Component<{ children: React.ReactNode }, { hasError: boolean, error: Error | null }> {
    constructor(props: { children: React.ReactNode }) {
        super(props);
        this.state = { hasError: false, error: null };
    }

    static getDerivedStateFromError(error: Error) {
        return { hasError: true, error };
    }

    componentDidCatch(error: Error, errorInfo: React.ErrorInfo) {
        console.error("VariantBuilder Crash:", error, errorInfo);
    }

    render() {
        if (this.state.hasError) {
            return (
                <div className="p-4 border border-red-500 bg-red-50 text-red-700 rounded">
                    <h3 className="font-bold">Variant Builder Error</h3>
                    <p className="text-sm">{this.state.error?.message}</p>
                </div>
            );
        }

        return this.props.children;
    }
}

const VariantBuilderContent: React.FC<VariantBuilderProps> = ({
    productId,
    productName,
    baseSku,
    onGenerate,
    initialVariants = [],
    onImageUpload
}) => {
    // API Queries
    const { data: configData, isLoading: isConfigLoading, error: configError } = useQuery({
        queryKey: ['variant-builder-config'],
        queryFn: adminService.getVariantBuilderConfig
    });

    const { data: attributesData, isLoading: isAttributesLoading } = useQuery({
        queryKey: ['product-attributes', productId],
        queryFn: () => adminService.getAttributes()
    });

    // State
    const [variants, setVariants] = useState<GeneratedVariant[]>([]);
    const [selectedIds, setSelectedIds] = useState<Set<string | number>>(new Set());
    const [collapsedCards, setCollapsedCards] = useState<Set<string | number>>(new Set());
    const [showDuplicateModal, setShowDuplicateModal] = useState<number | null>(null);
    const [showMatrixModal, setShowMatrixModal] = useState(false);

    // Matrix Generation State
    const [matrixSelection, setMatrixSelection] = useState<Record<string, string[]>>({});
    const [isGenerating, setIsGenerating] = useState(false);

    // Default config to prevent crashes
    const DEFAULT_CONFIG: BuilderConfig = {
        maxImagesPerVariant: 5,
        maxDuplicateCount: 10,
        allowedImageFormats: ['image/jpeg', 'image/png', 'image/webp'],
        maxImageSizeBytes: 5242880,
        skuFormat: '{baseSku}-{attributeCodes}',
        titleFormat: '{productName} - {attributes}',
        validationRules: {
            priceMinimum: 0,
            stockMinimum: 0,
            weightMinimum: 0,
            dimensionsRequired: false
        },
        fieldLabels: {
            cost: 'Cost',
            price: 'Price',
            salePrice: 'Sale Price',
            stock: 'Stock',
            weight: 'Weight',
            length: 'Length',
            breadth: 'Width',
            height: 'Height'
        }
    };

    const builderConfig = (configData?.data?.data as BuilderConfig) || DEFAULT_CONFIG;
    const availableAttributes = (attributesData?.data?.data || []) as AttributeConfig[];

    // Defensive mapping for initialVariants
    useEffect(() => {
        if (initialVariants && initialVariants.length > 0) {
            const mapped = initialVariants.map(v => {
                // Determine if we have nested or flat dimensions
                const length = v.length ?? v.dimensions?.length ?? '0';
                const breadth = v.breadth ?? v.dimensions?.breadth ?? '0';
                const height = v.height ?? v.dimensions?.height ?? '0';

                return {
                    ...v,
                    id: String(v.id),
                    // Map backend fields to frontend if missing (robustness)
                    sku: v.sku || '',
                    name: v.name || '',
                    price: v.price || '0',
                    sale_price: v.sale_price || '',
                    cost_price: v.cost_price || '0',
                    stock_quantity: v.stock_quantity ?? (v as any).stock ?? 0,
                    is_active: v.is_active ?? (v as any).enabled ?? true,
                    weight: v.weight || '0',
                    length,
                    breadth,
                    height,
                    dimensions: { length, breadth, height },
                    attributes: Array.isArray(v.attributes)
                        ? v.attributes
                        : Object.entries(v.attributes || {}).map(([name, value]) => ({
                            name,
                            value: String(value)
                        })),
                    images: v.images || []
                };
            });
            setVariants(mapped);
        }
    }, [initialVariants]);

    // Loading State
    if (isConfigLoading || isAttributesLoading) {
        return (
            <div className="variant-builder-loading">
                <RefreshCw className="loading-spinner" />
                <p className="font-bold text-muted uppercase tracking-wider text-xs">Loading Variant Builder Configuration...</p>
            </div>
        );
    }

    // Error State
    if (configError || !builderConfig) {
        return (
            <div className="variant-builder-error flex-column flex-center p-12 card" style={{ gap: '16px', border: '1px dashed var(--error)' }}>
                <AlertCircle size={40} className="text-error" />
                <div className="text-center">
                    <p className="font-bold text-lg">Failed to load builder configuration</p>
                    <p className="text-muted text-sm mt-1">Please ensure the backend endpoint is accessible.</p>
                </div>
                <button onClick={() => window.location.reload()} className="btn-primary">Retry Connection</button>
            </div>
        );
    }

    // Matrix Handlers
    const toggleMatrixValue = (attrName: string, value: string) => {
        const current = matrixSelection[attrName] || [];
        const next = current.includes(value)
            ? current.filter(v => v !== value)
            : [...current, value];
        setMatrixSelection({ ...matrixSelection, [attrName]: next });
    };

    const generateMatrix = () => {
        const selectedArrays = Object.entries(matrixSelection).filter(([_, vals]) => vals.length > 0);
        if (selectedArrays.length === 0) return;

        setIsGenerating(true);

        // Cartesian product
        // Helper to find IDs
        const findAttributeData = (attrName: string, value: string) => {
            const attr = availableAttributes.find(a => a.name === attrName);
            if (!attr) return {};
            const option = attr.options.find(o => o.value === value);
            return {
                attribute_id: attr.id,
                option_id: option?.id
            };
        };

        const generate = (index: number, currentCombo: VariantAttribute[]): any[] => {
            if (index === selectedArrays.length) {
                const sku = generateSKU(currentCombo);
                return [{
                    id: `temp-${Date.now()}-${Math.random().toString(36).substr(2, 9)}`,
                    sku,
                    name: generateTitle(currentCombo),
                    attributes: [...currentCombo],
                    price: '0',
                    sale_price: '',
                    cost_price: '0',
                    stock_quantity: 0,
                    is_active: true,
                    images: [],
                    weight: '0',
                    length: '0',
                    breadth: '0',
                    height: '0',
                    dimensions: { length: '0', breadth: '0', height: '0' }
                }];
            }

            const [attrName, values] = selectedArrays[index];
            let results: any[] = [];
            for (const val of values) {
                const idData = findAttributeData(attrName, val);
                results = results.concat(generate(index + 1, [...currentCombo, {
                    name: attrName,
                    value: val,
                    ...idData
                }]));
            }
            return results;
        };

        const newVariants = generate(0, []);
        const updated = [...variants, ...newVariants];
        setVariants(updated);
        onGenerate?.(updated);
        setMatrixSelection({});
        setIsGenerating(false);
    };

    // Generic Handlers
    const addManualVariant = () => {
        const newVariant: GeneratedVariant = {
            id: `manual-${Date.now()}`,
            sku: baseSku,
            name: generateTitle([]),
            attributes: availableAttributes.map(attr => ({
                name: attr.name,
                value: ''
            })),
            price: '0',
            sale_price: '',
            cost_price: '0',
            stock_quantity: 0,
            is_active: true,
            images: [],
            weight: '0',
            length: '0',
            breadth: '0',
            height: '0',
            dimensions: { length: '0', breadth: '0', height: '0' }
        };
        const updated = [...variants, newVariant];
        setVariants(updated);
        onGenerate?.(updated);
    };

    const generateSKU = (attributes: VariantAttribute[]): string => {
        const attributeCodes = attributes
            .map(attr => attr.value)
            .filter(val => val && String(val).toLowerCase() !== 'null' && String(val).trim() !== '')
            .map(val => String(val))
            .join('-');

        return builderConfig.skuFormat
            .replace('{baseSku}', baseSku)
            .replace('{attributeCodes}', attributeCodes || 'DEFAULT');
    };

    const generateTitle = (attributes: VariantAttribute[]): string => {
        const attributeValues = attributes
            .map(attr => attr.value)
            .filter(val => val && String(val).toLowerCase() !== 'null' && String(val).trim() !== '')
            .map(val => String(val))
            .join(' - ');

        return builderConfig.titleFormat
            .replace('{productName}', productName)
            .replace('{attributes}', attributeValues || 'Default');
    };

    const updateVariant = (index: number, field: string, value: any) => {
        const updated = [...variants];
        if (field.startsWith('dimensions.')) {
            const dimField = field.split('.')[1] as keyof VariantDimensions;
            updated[index].dimensions = updated[index].dimensions || { length: '0', breadth: '0', height: '0' };
            updated[index].dimensions[dimField] = value;
            // Also update flat fields for backend consistency
            (updated[index] as any)[dimField] = value;
        } else {
            (updated[index] as any)[field] = value;
        }
        setVariants(updated);
        onGenerate?.(updated);
    };

    const updateVariantAttribute = (index: number, attrName: string, attrValue: string) => {
        const updated = [...variants];
        const attrIndex = updated[index].attributes.findIndex(a => a.name === attrName);
        if (attrIndex !== -1) {
            updated[index].attributes[attrIndex].value = attrValue;
        } else {
            updated[index].attributes.push({ name: attrName, value: attrValue });
        }
        updated[index].name = generateTitle(updated[index].attributes);
        updated[index].sku = generateSKU(updated[index].attributes);
        setVariants(updated);
        onGenerate?.(updated);
    };

    const deleteVariant = async (index: number) => {
        const variant = variants[index];
        const vid = variant.id.toString();
        if (!vid.startsWith('manual-') && !vid.startsWith('temp-') && !vid.startsWith('dup-')) {
            try {
                await adminService.bulkDeleteVariants([parseInt(String(variant.id))]);
            } catch (err) {
                console.error("Delete failed", err);
            }
        }
        const updated = variants.filter((_, i) => i !== index);
        setVariants(updated);
        onGenerate?.(updated);
    };

    const executeDuplicate = async (count: number) => {
        const index = showDuplicateModal;
        if (index === null) return;

        const variant = variants[index];

        const duplicates = Array.from({ length: count }, (_, i) => ({
            ...variant,
            id: `dup-${Date.now()}-${i}`,
            sku: `${variant.sku}-COPY${i + 1}`,
            images: [...variant.images],
            attributes: variant.attributes.map(a => ({ ...a })),
            dimensions: { ...(variant.dimensions || { length: '0', breadth: '0', height: '0' }) }
        }));
        const updated = [...variants];
        updated.splice(index + 1, 0, ...duplicates);
        setVariants(updated);
        onGenerate?.(updated);
        setShowDuplicateModal(null);
    };

    // Selection Handlers
    const toggleSelect = (id: string | number) => {
        const next = new Set(selectedIds);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setSelectedIds(next);
    };

    const toggleCollapse = (id: string | number) => {
        const next = new Set(collapsedCards);
        if (next.has(id)) next.delete(id);
        else next.add(id);
        setCollapsedCards(next);
    };

    // Bulk Actions
    const bulkDelete = async () => {
        const realIds = Array.from(selectedIds)
            .filter(id => {
                const sid = id.toString();
                return !sid.startsWith('manual-') && !sid.startsWith('temp-') && !sid.startsWith('dup-');
            })
            .map(id => parseInt(id.toString()));

        if (realIds.length > 0) {
            await adminService.bulkDeleteVariants(realIds);
        }
        const updated = variants.filter(v => !selectedIds.has(String(v.id)));
        setVariants(updated);
        setSelectedIds(new Set());
        onGenerate?.(updated);
    };

    const bulkUpdatePrice = (price: string) => {
        const updated = variants.map(v => selectedIds.has(String(v.id)) ? { ...v, price } : v);
        setVariants(updated);
        setSelectedIds(new Set());
        onGenerate?.(updated);
    };

    const bulkUpdateStock = (stock: number) => {
        const updated = variants.map(v => selectedIds.has(String(v.id)) ? { ...v, stock_quantity: stock } : v);
        setVariants(updated);
        setSelectedIds(new Set());
        onGenerate?.(updated);
    };

    return (
        <div className="variant-builder">
            {/* Header with Generate Variation + Add Single Variant buttons */}
            <div className="variant-builder-header">
                <div className="header-info">
                    <h2 className="text-xl font-bold">Active Variants</h2>
                    <span>{variants.length} variant{variants.length !== 1 ? 's' : ''} defined</span>
                </div>

                {selectedIds.size > 0 && (
                    <BulkActionsBar
                        selectedCount={selectedIds.size}
                        onActivate={() => {
                            const updated = variants.map(v => selectedIds.has(String(v.id)) ? { ...v, is_active: true } : v);
                            setVariants(updated);
                            onGenerate?.(updated);
                        }}
                        onDeactivate={() => {
                            const updated = variants.map(v => selectedIds.has(String(v.id)) ? { ...v, is_active: false } : v);
                            setVariants(updated);
                            onGenerate?.(updated);
                        }}
                        onDelete={bulkDelete}
                        onUpdatePrice={bulkUpdatePrice}
                        onUpdateStock={bulkUpdateStock}
                        onDeselectAll={() => setSelectedIds(new Set())}
                        config={builderConfig}
                    />
                )}

                <div style={{ display: 'flex', gap: '8px' }}>
                    <Button
                        variant="secondary"
                        size="sm"
                        leftIcon={<Layers size={16} />}
                        onClick={() => setShowMatrixModal(true)}
                    >
                        Generate Variation
                    </Button>
                    <Button
                        variant="primary"
                        size="sm"
                        leftIcon={<Plus size={16} />}
                        onClick={addManualVariant}
                    >
                        Add Single Variant
                    </Button>
                </div>
            </div>

            <div className="variant-list">
                {variants.map((v, i) => (
                    <VariantCard
                        key={v.id}
                        variant={v}
                        index={i}
                        title={generateTitle(v.attributes)}
                        config={builderConfig}
                        availableAttributes={availableAttributes}
                        isSelected={selectedIds.has(v.id)}
                        isCollapsed={collapsedCards.has(v.id)}
                        onToggleSelect={() => toggleSelect(v.id)}
                        onToggleCollapse={() => toggleCollapse(v.id)}
                        onUpdate={(field, val) => updateVariant(i, field, val)}
                        onUpdateAttribute={(name, val) => updateVariantAttribute(i, name, val)}
                        onDelete={() => deleteVariant(i)}
                        onDuplicate={() => setShowDuplicateModal(i)}
                        onToggleStatus={() => updateVariant(i, 'is_active', !v.is_active)}
                        onImageUpload={async (e, slot) => {
                            if (e.target.files && e.target.files[0]) {
                                try {
                                    const file = e.target.files[0];
                                    const url = await onImageUpload(file);
                                    const updated = [...variants];
                                    if (!updated[i].images) updated[i].images = [];
                                    updated[i].images[slot] = url;
                                    setVariants(updated);
                                    onGenerate?.(updated);
                                } catch (err) {
                                    console.error("Upload failed", err);
                                    // Optionally show toast here if we had access to it
                                }
                            }
                        }}
                        onRemoveImage={(slot) => {
                            const updated = [...variants];
                            updated[i].images.splice(slot, 1);
                            setVariants(updated);
                            onGenerate?.(updated);
                        }}
                    />
                ))}
            </div>

            {
                showDuplicateModal !== null && (
                    <DuplicateModal
                        maxCount={builderConfig.maxDuplicateCount}
                        onConfirm={executeDuplicate}
                        onCancel={() => setShowDuplicateModal(null)}
                    />
                )
            }

            {/* Variation Matrix Modal */}
            {
                showMatrixModal && (
                    <div className="vb-modal-overlay" onClick={() => setShowMatrixModal(false)}>
                        <div className="vb-modal-content" onClick={(e) => e.stopPropagation()}>
                            <div className="vb-modal-header">
                                <div>
                                    <h2 style={{ fontSize: '1.2rem', fontWeight: 700, margin: 0 }}>Generate Variations</h2>
                                    <p style={{ fontSize: '0.85rem', color: 'var(--text-muted)', margin: '4px 0 0' }}>
                                        Select attribute values to generate combinations
                                    </p>
                                </div>
                                <Button variant="ghost" size="sm" onClick={() => setShowMatrixModal(false)}>
                                    <X size={18} />
                                </Button>
                            </div>

                            <div className="vb-modal-body">
                                <div className="matrix-grid">
                                    {availableAttributes.map(attr => (
                                        <div key={attr.id} className="matrix-attr-card">
                                            <div className="matrix-attr-header">
                                                <span style={{ fontWeight: 600 }}>{attr.name}</span>
                                                <span className="text-primary" style={{ fontSize: '0.8rem' }}>
                                                    {matrixSelection[attr.name]?.length || 0} selected
                                                </span>
                                            </div>
                                            <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginTop: '10px' }}>
                                                {attr.options.map(opt => (
                                                    <button
                                                        key={opt.id}
                                                        onClick={() => toggleMatrixValue(attr.name, opt.value)}
                                                        className={`vb-tag-btn ${matrixSelection[attr.name]?.includes(opt.value) ? 'active' : ''}`}
                                                    >
                                                        {opt.value}
                                                    </button>
                                                ))}
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            </div>

                            <div className="vb-modal-footer">
                                <Button variant="ghost" size="sm" onClick={() => setShowMatrixModal(false)}>
                                    Cancel
                                </Button>
                                <Button
                                    variant="primary"
                                    size="sm"
                                    leftIcon={isGenerating ? <RefreshCw className="vb-spin" size={16} /> : <Layers size={16} />}
                                    disabled={Object.values(matrixSelection).flat().length === 0 || isGenerating}
                                    onClick={() => { generateMatrix(); setShowMatrixModal(false); }}
                                >
                                    Generate {Object.values(matrixSelection).flat().length > 0 ? `(${Object.values(matrixSelection).reduce((acc, vals) => acc * (vals.length || 1), 1)} combos)` : ''}
                                </Button>
                            </div>
                        </div>
                    </div>
                )
            }
        </div >
    );
};

export const VariantBuilder: React.FC<VariantBuilderProps> = (props) => (
    <VariantBuilderErrorBoundary>
        <VariantBuilderContent {...props} />
    </VariantBuilderErrorBoundary>
);
