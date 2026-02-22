# AGENT PROMPT: E-Commerce Variant Builder System

## MISSION
Create a complete, production-ready e-commerce product variant builder React component system with TypeScript. This system MUST be 100% API-driven with ZERO hardcoded values.

---

## CRITICAL RULES (ABSOLUTE - NO EXCEPTIONS)

### RULE 1: NO HARDCODED VALUES
- ❌ NEVER write: `<label>Price</label>`
- ✅ ALWAYS write: `<label>{config.fieldLabels.price}</label>`
- ❌ NEVER write: `const maxImages = 10;`
- ✅ ALWAYS write: `const maxImages = config.maxImagesPerVariant;`
- ❌ NEVER write: `['1KG', '2KG', '5KG']`
- ✅ ALWAYS write: `attribute.values.map(v => v.displayValue)`

### RULE 2: BACKEND IS SOURCE OF TRUTH
- SKU generation format comes from API
- Title generation format comes from API
- All field labels come from API
- All validation rules come from API
- All limits (max images, max duplicates) come from API

### RULE 3: WAIT FOR CONFIGURATION
- Show loading state while fetching config
- Do NOT render component until config loaded
- Handle API failures with error states

### RULE 4: TYPE EVERYTHING
- Full TypeScript support
- No `any` types
- All props typed
- All state typed
- All API responses typed

---

## SYSTEM ARCHITECTURE

### File Structure
```
variant-builder/
├── types.ts                  # Type definitions
├── VariantBuilder.tsx        # Main container
├── VariantCard.tsx          # Variant editor card
├── AttributeSelector.tsx    # Dynamic attribute dropdown
├── BulkActionsBar.tsx       # Bulk operations
├── DuplicateModal.tsx       # Duplicate modal
├── VariantBuilder.css       # Complete styling
└── index.ts                 # Exports
```

---

## DETAILED COMPONENT SPECIFICATIONS

### 1. types.ts

Create complete TypeScript type definitions:

```typescript
export interface VariantDimensions {
    length: string;
    breadth: string;
    height: string;
}

export interface VariantAttribute {
    name: string;
    value: string;
}

export interface GeneratedVariant {
    id: string;
    sku: string;
    attributes: VariantAttribute[];
    price: string;
    sale_price: string;
    cost_price: string;
    stock: number;
    enabled: boolean;
    images: string[];
    weight: string;
    dimensions: VariantDimensions;
    manufacturer_code?: string;
    barcode?: string;
}

export interface BuilderConfig {
    maxImagesPerVariant: number;
    maxDuplicateCount: number;
    allowedImageFormats: string[];
    maxImageSizeBytes: number;
    skuFormat: string;
    titleFormat: string;
    validationRules: {
        priceMinimum: number;
        stockMinimum: number;
        weightMinimum: number;
        dimensionsRequired: boolean;
    };
    fieldLabels: {
        cost: string;
        price: string;
        salePrice: string;
        stock: string;
        weight: string;
        length: string;
        breadth: string;
        height: string;
    };
}

export interface AttributeConfig {
    id: string;
    name: string;
    displayName: string;
    type: 'dropdown' | 'text' | 'number';
    required: boolean;
    sortOrder: number;
    values: AttributeValue[];
}

export interface AttributeValue {
    id: string;
    value: string;
    displayValue: string;
}
```

---

### 2. VariantBuilder.tsx (MAIN COMPONENT)

#### Props Interface
```typescript
interface VariantBuilderProps {
    productId: string;
    productName: string;
    baseSku: string;
    onGenerate?: (variants: GeneratedVariant[]) => void;
    initialVariants?: GeneratedVariant[];
}
```

#### Required API Calls (React Query)
```typescript
// 1. Get builder configuration
const { data: configData, isLoading: isConfigLoading } = useQuery({
    queryKey: ['variant-builder-config'],
    queryFn: adminService.getVariantBuilderConfig
});

// 2. Get product attributes
const { data: attributesData, isLoading: isAttributesLoading } = useQuery({
    queryKey: ['product-attributes', productId],
    queryFn: () => adminService.getProductAttributes(productId)
});

const builderConfig = configData?.data?.data as BuilderConfig;
const availableAttributes = attributesData?.data?.data as AttributeConfig[];
```

#### Loading State (REQUIRED)
```typescript
if (isConfigLoading) {
    return (
        <div className="variant-builder-loading">
            <RefreshCw className="loading-spinner" />
            <p>Loading Variant Builder Configuration...</p>
        </div>
    );
}

if (!builderConfig) {
    return (
        <div className="variant-builder-error">
            <AlertCircle className="error-icon" />
            <p>Failed to load configuration</p>
            <button onClick={() => window.location.reload()}>Retry</button>
        </div>
    );
}
```

#### State Management
```typescript
const [variants, setVariants] = useState<GeneratedVariant[]>(initialVariants);
const [selectedIds, setSelectedIds] = useState<Set<string>>(new Set());
const [collapsedCards, setCollapsedCards] = useState<Set<string>>(new Set());
```

#### Core Functions

**Add Manual Variant:**
```typescript
const addManualVariant = () => {
    const newVariant: GeneratedVariant = {
        id: `manual-${Date.now()}`,
        sku: baseSku,
        attributes: availableAttributes.map(attr => ({
            name: attr.name,
            value: ''
        })),
        price: '0',
        sale_price: '',
        cost_price: '0',
        stock: 0,
        enabled: true,
        images: [],
        weight: '0',
        dimensions: { length: '0', breadth: '0', height: '0' }
    };
    setVariants([...variants, newVariant]);
};
```

**Generate SKU (Uses Config Format):**
```typescript
const generateSKU = (attributes: VariantAttribute[]): string => {
    const attributeCodes = attributes
        .filter(attr => attr.value)
        .map(attr => attr.value)
        .join('-');
    
    return builderConfig.skuFormat
        .replace('{baseSku}', baseSku)
        .replace('{attributeCodes}', attributeCodes);
};
```

**Generate Title (Uses Config Format):**
```typescript
const generateTitle = (attributes: VariantAttribute[]): string => {
    const attributeValues = attributes
        .filter(attr => attr.value)
        .map(attr => attr.value)
        .join(' - ');
    
    return builderConfig.titleFormat
        .replace('{productName}', productName)
        .replace('{attributes}', attributeValues);
};
```

**Update Variant:**
```typescript
const updateVariant = (index: number, field: string, value: any) => {
    const updated = [...variants];
    
    if (field.startsWith('dimensions.')) {
        const dimField = field.split('.')[1] as keyof VariantDimensions;
        updated[index].dimensions[dimField] = value;
    } else {
        (updated[index] as any)[field] = value;
    }
    
    setVariants(updated);
    onGenerate?.(updated);
};
```

**Update Attribute (Regenerates SKU):**
```typescript
const updateVariantAttribute = (index: number, attrName: string, attrValue: string) => {
    const updated = [...variants];
    const attrIndex = updated[index].attributes.findIndex(a => a.name === attrName);
    
    if (attrIndex !== -1) {
        updated[index].attributes[attrIndex].value = attrValue;
    }
    
    // Regenerate SKU
    updated[index].sku = generateSKU(updated[index].attributes);
    
    setVariants(updated);
    onGenerate?.(updated);
};
```

**Delete Variant:**
```typescript
const deleteVariant = async (index: number) => {
    const variant = variants[index];
    
    // If saved variant, delete from backend
    if (!variant.id.startsWith('manual-') && !variant.id.startsWith('temp-')) {
        await adminService.deleteVariant(parseInt(variant.id));
    }
    
    const updated = variants.filter((_, i) => i !== index);
    setVariants(updated);
    onGenerate?.(updated);
};
```

**Duplicate Variant:**
```typescript
const executeDuplicate = async (index: number, count: number) => {
    const variant = variants[index];
    
    // If saved variant, use backend
    if (!variant.id.startsWith('manual-') && !variant.id.startsWith('temp-')) {
        const response = await adminService.duplicateVariant(parseInt(variant.id), count);
        // Add returned variants
    } else {
        // Local duplication
        const duplicates = Array.from({ length: count }, (_, i) => ({
            ...variant,
            id: `dup-${Date.now()}-${i}`,
            sku: `${variant.sku}-COPY${i + 1}`,
            images: [...variant.images],
            attributes: variant.attributes.map(a => ({ ...a }))
        }));
        
        const updated = [...variants];
        updated.splice(index + 1, 0, ...duplicates);
        setVariants(updated);
    }
};
```

**Bulk Operations:**
```typescript
const bulkActivate = () => {
    const updated = variants.map(v => 
        selectedIds.has(v.id) ? { ...v, enabled: true } : v
    );
    setVariants(updated);
    setSelectedIds(new Set());
};

const bulkDeactivate = () => {
    const updated = variants.map(v => 
        selectedIds.has(v.id) ? { ...v, enabled: false } : v
    );
    setVariants(updated);
    setSelectedIds(new Set());
};

const bulkDelete = async () => {
    const realIds = Array.from(selectedIds)
        .filter(id => !id.startsWith('manual-') && !id.startsWith('temp-'))
        .map(id => parseInt(id));
    
    if (realIds.length > 0) {
        await adminService.bulkDeleteVariants(realIds);
    }
    
    const updated = variants.filter(v => !selectedIds.has(v.id));
    setVariants(updated);
    setSelectedIds(new Set());
};

const bulkUpdatePrice = (price: string) => {
    const updated = variants.map(v => 
        selectedIds.has(v.id) ? { ...v, price } : v
    );
    setVariants(updated);
    setSelectedIds(new Set());
};

const bulkUpdateStock = (stock: number) => {
    const updated = variants.map(v => 
        selectedIds.has(v.id) ? { ...v, stock } : v
    );
    setVariants(updated);
    setSelectedIds(new Set());
};
```

#### JSX Structure
```typescript
return (
    <div className="variant-builder">
        {/* Header */}
        <div className="variant-builder-header">
            <div className="header-info">
                <h2>Product Variants</h2>
                <span>{variants.length} variant{variants.length !== 1 ? 's' : ''}</span>
            </div>
            <button onClick={addManualVariant}>
                <Plus size={18} />
                Add Variant
            </button>
        </div>

        {/* Bulk Actions Bar (when variants selected) */}
        {selectedIds.size > 0 && (
            <BulkActionsBar
                selectedCount={selectedIds.size}
                onActivate={bulkActivate}
                onDeactivate={bulkDeactivate}
                onDelete={bulkDelete}
                onUpdatePrice={bulkUpdatePrice}
                onUpdateStock={bulkUpdateStock}
                onDeselectAll={() => setSelectedIds(new Set())}
                config={builderConfig}
            />
        )}

        {/* Variant List */}
        <div className="variant-list">
            {variants.map((variant, index) => (
                <VariantCard
                    key={variant.id}
                    variant={variant}
                    index={index}
                    title={generateTitle(variant.attributes)}
                    config={builderConfig}
                    availableAttributes={availableAttributes}
                    isSelected={selectedIds.has(variant.id)}
                    isCollapsed={collapsedCards.has(variant.id)}
                    onToggleSelect={() => toggleSelect(variant.id)}
                    onToggleCollapse={() => toggleCollapse(variant.id)}
                    onUpdate={(field, value) => updateVariant(index, field, value)}
                    onUpdateAttribute={(name, val) => updateVariantAttribute(index, name, val)}
                    onDelete={() => deleteVariant(index)}
                    onDuplicate={() => handleDuplicate(index)}
                    onToggleStatus={() => toggleStatus(index)}
                    validateImage={validateImage}
                />
            ))}
        </div>

        {/* Duplicate Modal */}
        {showDuplicateModal && (
            <DuplicateModal
                maxCount={builderConfig.maxDuplicateCount}
                onConfirm={executeDuplicate}
                onCancel={() => setShowDuplicateModal(false)}
            />
        )}
    </div>
);
```

---

### 3. VariantCard.tsx

#### Props Interface
```typescript
interface VariantCardProps {
    variant: GeneratedVariant;
    index: number;
    title: string;
    config: BuilderConfig;
    availableAttributes: AttributeConfig[];
    isSelected: boolean;
    isCollapsed: boolean;
    onToggleSelect: () => void;
    onToggleCollapse: () => void;
    onUpdate: (field: string, value: any) => void;
    onUpdateAttribute: (attrName: string, attrValue: string) => void;
    onDelete: () => void;
    onDuplicate: () => void;
    onToggleStatus: () => void;
    validateImage: (file: File) => string | null;
}
```

#### JSX Structure
```typescript
return (
    <div className={`variant-card ${variant.enabled ? 'active' : 'inactive'} ${isSelected ? 'selected' : ''}`}>
        {/* Header */}
        <div className="variant-card-header">
            <div className="header-left">
                <input type="checkbox" checked={isSelected} onChange={onToggleSelect} />
                <div className="variant-number">#{index + 1}</div>
                <div className="variant-title">
                    <h3>{title || 'Untitled Variant'}</h3>
                    <span className="variant-sku">{variant.sku}</span>
                </div>
            </div>
            <div className="header-right">
                <button onClick={onToggleStatus} className={`status-toggle ${variant.enabled ? 'active' : 'inactive'}`}>
                    {variant.enabled ? <Check size={16} /> : <X size={16} />}
                    <span>{variant.enabled ? 'ACT' : 'INA'}</span>
                </button>
                <button onClick={onDuplicate}><Copy size={18} /></button>
                <button onClick={onDelete}><Trash2 size={18} /></button>
                <button onClick={onToggleCollapse}>
                    {isCollapsed ? <ChevronDown size={18} /> : <ChevronUp size={18} />}
                </button>
            </div>
        </div>

        {/* Body (when not collapsed) */}
        {!isCollapsed && (
            <div className="variant-card-body">
                {/* Attributes Section */}
                <div className="attributes-section">
                    <label className="section-label">Variant Attributes</label>
                    <div className="attributes-grid">
                        {availableAttributes.map(attr => (
                            <AttributeSelector
                                key={attr.id}
                                attribute={attr}
                                value={variant.attributes.find(a => a.name === attr.name)?.value || ''}
                                onChange={(value) => onUpdateAttribute(attr.name, value)}
                            />
                        ))}
                    </div>
                </div>

                {/* SKU Field */}
                <div className="sku-section">
                    <label>SKU</label>
                    <input
                        type="text"
                        value={variant.sku}
                        onChange={(e) => onUpdate('sku', e.target.value)}
                        className="sku-input"
                    />
                </div>

                {/* Pricing Section - CRITICAL: Labels from config */}
                <div className="pricing-section">
                    <label className="section-label">Pricing & Inventory</label>
                    <div className="pricing-grid">
                        <div className="form-field">
                            <label>{config.fieldLabels.cost}</label>
                            <input
                                type="number"
                                value={variant.cost_price}
                                onChange={(e) => onUpdate('cost_price', e.target.value)}
                                min={config.validationRules.priceMinimum}
                            />
                        </div>
                        <div className="form-field highlighted">
                            <label className="primary">{config.fieldLabels.price}</label>
                            <input
                                type="number"
                                value={variant.price}
                                onChange={(e) => onUpdate('price', e.target.value)}
                                min={config.validationRules.priceMinimum}
                                required
                            />
                        </div>
                        <div className="form-field">
                            <label>{config.fieldLabels.salePrice}</label>
                            <input
                                type="number"
                                value={variant.sale_price}
                                onChange={(e) => onUpdate('sale_price', e.target.value)}
                            />
                        </div>
                        <div className="form-field">
                            <label>{config.fieldLabels.stock}</label>
                            <input
                                type="number"
                                value={variant.stock}
                                onChange={(e) => onUpdate('stock', parseInt(e.target.value) || 0)}
                                min={config.validationRules.stockMinimum}
                            />
                        </div>
                    </div>
                </div>

                {/* Shipping Section - CRITICAL: Labels from config */}
                <div className="shipping-section">
                    <label className="section-label">Shipping Details</label>
                    <div className="shipping-grid">
                        <div className="form-field">
                            <label>{config.fieldLabels.weight}</label>
                            <input
                                type="number"
                                value={variant.weight}
                                onChange={(e) => onUpdate('weight', e.target.value)}
                                min={config.validationRules.weightMinimum}
                            />
                        </div>
                        <div className="form-field">
                            <label>{config.fieldLabels.length}</label>
                            <input
                                type="number"
                                value={variant.dimensions.length}
                                onChange={(e) => onUpdate('dimensions.length', e.target.value)}
                                required={config.validationRules.dimensionsRequired}
                            />
                        </div>
                        <div className="form-field">
                            <label>{config.fieldLabels.breadth}</label>
                            <input
                                type="number"
                                value={variant.dimensions.breadth}
                                onChange={(e) => onUpdate('dimensions.breadth', e.target.value)}
                                required={config.validationRules.dimensionsRequired}
                            />
                        </div>
                        <div className="form-field">
                            <label>{config.fieldLabels.height}</label>
                            <input
                                type="number"
                                value={variant.dimensions.height}
                                onChange={(e) => onUpdate('dimensions.height', e.target.value)}
                                required={config.validationRules.dimensionsRequired}
                            />
                        </div>
                    </div>
                </div>

                {/* Images Section - CRITICAL: Count from config */}
                <div className="images-section">
                    <label className="section-label">
                        Images ({variant.images.length}/{config.maxImagesPerVariant})
                    </label>
                    <div className="images-grid">
                        {[...Array(config.maxImagesPerVariant)].map((_, slotIdx) => (
                            <div key={slotIdx} className="image-slot">
                                {variant.images[slotIdx] ? (
                                    <div className="image-preview">
                                        <img src={variant.images[slotIdx]} alt={`Image ${slotIdx + 1}`} />
                                        <button onClick={() => removeImage(slotIdx)}>
                                            <X size={14} />
                                        </button>
                                    </div>
                                ) : (
                                    <label className="image-upload-label">
                                        <input
                                            type="file"
                                            accept={config.allowedImageFormats.join(',')}
                                            onChange={(e) => handleImageUpload(e, slotIdx)}
                                            style={{ display: 'none' }}
                                        />
                                        <Upload size={20} />
                                        <span>Upload</span>
                                    </label>
                                )}
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        )}
    </div>
);
```

---

### 4. AttributeSelector.tsx

```typescript
interface AttributeSelectorProps {
    attribute: AttributeConfig;
    value: string;
    onChange: (value: string) => void;
}

const AttributeSelector: React.FC<AttributeSelectorProps> = ({ attribute, value, onChange }) => {
    return (
        <div className="attribute-selector">
            <label>
                {attribute.displayName}
                {attribute.required && <span className="required-mark">*</span>}
            </label>
            
            {attribute.type === 'dropdown' ? (
                <select value={value} onChange={(e) => onChange(e.target.value)} required={attribute.required}>
                    <option value="">-- Select {attribute.displayName} --</option>
                    {attribute.values.map(val => (
                        <option key={val.id} value={val.value}>
                            {val.displayValue}
                        </option>
                    ))}
                </select>
            ) : (
                <input
                    type={attribute.type === 'number' ? 'number' : 'text'}
                    value={value}
                    onChange={(e) => onChange(e.target.value)}
                    required={attribute.required}
                    placeholder={`Enter ${attribute.displayName}`}
                />
            )}
        </div>
    );
};
```

---

### 5. BulkActionsBar.tsx

```typescript
interface BulkActionsBarProps {
    selectedCount: number;
    onActivate: () => void;
    onDeactivate: () => void;
    onDelete: () => void;
    onUpdatePrice: (price: string) => void;
    onUpdateStock: (stock: number) => void;
    onDeselectAll: () => void;
    config: BuilderConfig;
}

const BulkActionsBar: React.FC<BulkActionsBarProps> = ({
    selectedCount,
    onActivate,
    onDeactivate,
    onDelete,
    onUpdatePrice,
    onUpdateStock,
    onDeselectAll,
    config
}) => {
    const [showPriceInput, setShowPriceInput] = useState(false);
    const [showStockInput, setShowStockInput] = useState(false);
    const [bulkPrice, setBulkPrice] = useState('');
    const [bulkStock, setBulkStock] = useState('');

    return (
        <div className="bulk-actions-bar">
            <div className="bulk-actions-left">
                <span>{selectedCount} selected</span>
                <button onClick={onDeselectAll}>Deselect All</button>
            </div>
            <div className="bulk-actions-right">
                <button onClick={onActivate}>
                    <Check size={16} /> Activate
                </button>
                <button onClick={onDeactivate}>
                    <X size={16} /> Deactivate
                </button>
                
                {/* Price Update - CRITICAL: Label from config */}
                {showPriceInput ? (
                    <div className="input-wrapper">
                        <input
                            type="number"
                            value={bulkPrice}
                            onChange={(e) => setBulkPrice(e.target.value)}
                            placeholder={config.fieldLabels.price}
                            min={config.validationRules.priceMinimum}
                        />
                        <button onClick={() => { onUpdatePrice(bulkPrice); setShowPriceInput(false); }}>
                            <Check size={14} />
                        </button>
                        <button onClick={() => setShowPriceInput(false)}>
                            <X size={14} />
                        </button>
                    </div>
                ) : (
                    <button onClick={() => setShowPriceInput(true)}>
                        Update {config.fieldLabels.price}
                    </button>
                )}
                
                {/* Stock Update - CRITICAL: Label from config */}
                {showStockInput ? (
                    <div className="input-wrapper">
                        <input
                            type="number"
                            value={bulkStock}
                            onChange={(e) => setBulkStock(e.target.value)}
                            placeholder={config.fieldLabels.stock}
                            min={config.validationRules.stockMinimum}
                        />
                        <button onClick={() => { onUpdateStock(parseInt(bulkStock)); setShowStockInput(false); }}>
                            <Check size={14} />
                        </button>
                        <button onClick={() => setShowStockInput(false)}>
                            <X size={14} />
                        </button>
                    </div>
                ) : (
                    <button onClick={() => setShowStockInput(true)}>
                        Update {config.fieldLabels.stock}
                    </button>
                )}
                
                <button onClick={onDelete} className="delete">
                    <Trash2 size={16} /> Delete
                </button>
            </div>
        </div>
    );
};
```

---

### 6. DuplicateModal.tsx

```typescript
interface DuplicateModalProps {
    maxCount: number;
    onConfirm: (count: number) => void;
    onCancel: () => void;
}

const DuplicateModal: React.FC<DuplicateModalProps> = ({ maxCount, onConfirm, onCancel }) => {
    const [count, setCount] = useState<number>(1);
    const [error, setError] = useState<string>('');

    const handleConfirm = () => {
        if (count < 1 || count > maxCount) {
            setError(`Count must be between 1 and ${maxCount}`);
            return;
        }
        onConfirm(count);
    };

    return (
        <div className="modal-overlay" onClick={onCancel}>
            <div className="modal-content" onClick={(e) => e.stopPropagation()}>
                <div className="modal-header">
                    <h3>
                        <Copy size={20} />
                        Duplicate Variant
                    </h3>
                    <button onClick={onCancel}>
                        <X size={20} />
                    </button>
                </div>
                <div className="modal-body">
                    <label>How many duplicates?</label>
                    <input
                        type="number"
                        value={count}
                        onChange={(e) => setCount(parseInt(e.target.value) || 1)}
                        min={1}
                        max={maxCount}
                        autoFocus
                    />
                    <p>Maximum: {maxCount} duplicates</p>
                    {error && <div className="error-message">{error}</div>}
                </div>
                <div className="modal-footer">
                    <button onClick={onCancel}>Cancel</button>
                    <button onClick={handleConfirm}>
                        Create {count} Duplicate{count !== 1 ? 's' : ''}
                    </button>
                </div>
            </div>
        </div>
    );
};
```

---

### 7. VariantBuilder.css

Create comprehensive styling with:

```css
/* CSS Variables for theming */
:root {
    --vb-primary: #f59e0b;
    --vb-primary-hover: #d97706;
    --vb-primary-light: #fef3c7;
    --vb-success: #10b981;
    --vb-danger: #ef4444;
    --vb-gray-50: #f9fafb;
    --vb-gray-100: #f3f4f6;
    /* ... more colors */
    
    --vb-space-xs: 4px;
    --vb-space-sm: 8px;
    --vb-space-md: 12px;
    --vb-space-lg: 16px;
    --vb-space-xl: 24px;
    
    --vb-radius-sm: 4px;
    --vb-radius-md: 6px;
    --vb-radius-lg: 8px;
    
    --vb-shadow-sm: 0 1px 2px 0 rgba(0, 0, 0, 0.05);
    --vb-shadow-md: 0 4px 6px -1px rgba(0, 0, 0, 0.1);
}

/* Main Container */
.variant-builder {
    width: 100%;
    max-width: 1400px;
    margin: 0 auto;
    padding: var(--vb-space-xl);
}

/* Loading State */
.variant-builder-loading {
    display: flex;
    align-items: center;
    justify-content: center;
    min-height: 400px;
}

.loading-spinner {
    animation: spin 1s linear infinite;
}

@keyframes spin {
    from { transform: rotate(0deg); }
    to { transform: rotate(360deg); }
}

/* Header */
.variant-builder-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    margin-bottom: var(--vb-space-xl);
    padding-bottom: var(--vb-space-lg);
    border-bottom: 2px solid var(--vb-gray-200);
}

/* Bulk Actions Bar */
.bulk-actions-bar {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--vb-space-md) var(--vb-space-lg);
    background: linear-gradient(135deg, #fef3c7 0%, #fed7aa 100%);
    border: 1px solid var(--vb-primary);
    border-radius: var(--vb-radius-lg);
    margin-bottom: var(--vb-space-lg);
}

/* Variant Card */
.variant-card {
    background: white;
    border: 2px solid var(--vb-gray-200);
    border-radius: var(--vb-radius-lg);
    margin-bottom: var(--vb-space-lg);
    transition: all 0.2s;
}

.variant-card:hover {
    border-color: var(--vb-gray-300);
    box-shadow: var(--vb-shadow-md);
}

.variant-card.selected {
    border-color: var(--vb-primary);
    box-shadow: 0 0 0 3px var(--vb-primary-light);
}

.variant-card.inactive {
    opacity: 0.6;
}

/* Card Header */
.variant-card-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--vb-space-md) var(--vb-space-lg);
    background: var(--vb-gray-50);
    border-bottom: 1px solid var(--vb-gray-200);
}

.variant-number {
    display: flex;
    align-items: center;
    justify-content: center;
    width: 32px;
    height: 32px;
    background: var(--vb-primary);
    color: white;
    border-radius: var(--vb-radius-md);
    font-size: 12px;
    font-weight: 700;
}

.status-toggle {
    display: flex;
    align-items: center;
    gap: 4px;
    padding: 6px 10px;
    border: 1px solid;
    border-radius: var(--vb-radius-md);
    font-size: 11px;
    font-weight: 700;
    cursor: pointer;
    transition: all 0.15s;
}

.status-toggle.active {
    background: var(--vb-success-light);
    color: var(--vb-success);
    border-color: var(--vb-success);
}

.status-toggle.inactive {
    background: var(--vb-gray-100);
    color: var(--vb-gray-600);
    border-color: var(--vb-gray-300);
}

/* Card Body */
.variant-card-body {
    padding: var(--vb-space-lg);
    display: flex;
    flex-direction: column;
    gap: var(--vb-space-lg);
}

/* Sections */
.attributes-section,
.sku-section,
.pricing-section,
.shipping-section,
.images-section {
    padding: var(--vb-space-md);
    background: var(--vb-gray-50);
    border: 1px solid var(--vb-gray-200);
    border-radius: var(--vb-radius-md);
}

.section-label {
    display: block;
    margin-bottom: var(--vb-space-md);
    font-size: 11px;
    font-weight: 800;
    color: var(--vb-gray-600);
    text-transform: uppercase;
    letter-spacing: 0.5px;
}

/* Grids */
.attributes-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(200px, 1fr));
    gap: var(--vb-space-md);
}

.pricing-grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: var(--vb-space-md);
}

.shipping-grid {
    display: grid;
    grid-template-columns: 1fr repeat(3, 80px);
    gap: var(--vb-space-sm);
}

.images-grid {
    display: grid;
    grid-template-columns: repeat(auto-fill, minmax(80px, 1fr));
    gap: var(--vb-space-sm);
}

/* Form Fields */
.form-field {
    display: flex;
    flex-direction: column;
}

.field-label {
    margin-bottom: 6px;
    font-size: 10px;
    font-weight: 700;
    color: var(--vb-gray-600);
    text-transform: uppercase;
}

.field-label.primary {
    color: var(--vb-primary);
}

input[type="number"],
input[type="text"],
select {
    padding: 8px 10px;
    background: white;
    border: 1px solid var(--vb-gray-300);
    border-radius: var(--vb-radius-sm);
    font-size: 14px;
    transition: all 0.15s;
}

input:focus,
select:focus {
    outline: none;
    border-color: var(--vb-primary);
    box-shadow: 0 0 0 3px var(--vb-primary-light);
}

/* Image Slots */
.image-slot {
    position: relative;
    aspect-ratio: 1;
    background: white;
    border: 2px dashed var(--vb-gray-300);
    border-radius: var(--vb-radius-md);
    overflow: hidden;
    transition: border-color 0.15s;
}

.image-slot:hover {
    border-color: var(--vb-primary);
}

.image-preview {
    position: relative;
    width: 100%;
    height: 100%;
}

.image-preview img {
    width: 100%;
    height: 100%;
    object-fit: cover;
}

.image-upload-label {
    display: flex;
    flex-direction: column;
    align-items: center;
    justify-content: center;
    width: 100%;
    height: 100%;
    color: var(--vb-gray-400);
    cursor: pointer;
    transition: all 0.15s;
}

.image-upload-label:hover {
    color: var(--vb-primary);
    background: var(--vb-primary-light);
}

/* Modal */
.modal-overlay {
    position: fixed;
    top: 0;
    left: 0;
    right: 0;
    bottom: 0;
    background: rgba(0, 0, 0, 0.5);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 1000;
}

.modal-content {
    background: white;
    border-radius: var(--vb-radius-xl);
    box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.1);
    width: 90%;
    max-width: 500px;
}

.modal-header {
    display: flex;
    justify-content: space-between;
    align-items: center;
    padding: var(--vb-space-lg) var(--vb-space-xl);
    border-bottom: 1px solid var(--vb-gray-200);
}

.modal-body {
    padding: var(--vb-space-xl);
}

.modal-footer {
    display: flex;
    justify-content: flex-end;
    gap: var(--vb-space-sm);
    padding: var(--vb-space-lg) var(--vb-space-xl);
    border-top: 1px solid var(--vb-gray-200);
}

/* Responsive */
@media (max-width: 768px) {
    .variant-builder {
        padding: var(--vb-space-md);
    }
    
    .variant-card-header {
        flex-direction: column;
        gap: var(--vb-space-sm);
    }
    
    .pricing-grid,
    .shipping-grid {
        grid-template-columns: 1fr;
    }
    
    .bulk-actions-bar {
        flex-direction: column;
        gap: var(--vb-space-sm);
    }
}
```

---

### 8. API Service Methods

Add these to your `adminService.ts`:

```typescript
export const adminService = {
    // Configuration
    getVariantBuilderConfig: async () => {
        return api.get('/api/configuration/variant-builder');
    },
    
    // Attributes
    getProductAttributes: async (productId: string) => {
        return api.get(`/api/products/${productId}/attributes`);
    },
    
    // Variants
    getProductVariants: async (productId: string) => {
        return api.get(`/api/products/${productId}/variants`);
    },
    
    createVariant: async (productId: string, variantData: any) => {
        return api.post(`/api/products/${productId}/variants`, variantData);
    },
    
    updateVariant: async (productId: string, variantId: number, variantData: any) => {
        return api.put(`/api/products/${productId}/variants/${variantId}`, variantData);
    },
    
    deleteVariant: async (variantId: number) => {
        return api.delete(`/api/variants/${variantId}`);
    },
    
    duplicateVariant: async (variantId: number, count: number = 1) => {
        return api.post(`/api/variants/${variantId}/duplicate`, { count });
    },
    
    // Bulk Operations
    bulkDeleteVariants: async (variantIds: number[]) => {
        return api.delete('/api/variants/bulk', { data: { variantIds } });
    },
    
    bulkUpdateVariants: async (variantIds: number[], updates: any) => {
        return api.patch('/api/variants/bulk', { variantIds, updates });
    },
    
    // Image Upload
    uploadImage: async (file: File) => {
        const formData = new FormData();
        formData.append('image', file);
        return api.post('/api/upload/image', formData, {
            headers: { 'Content-Type': 'multipart/form-data' }
        });
    }
};
```

---

## BACKEND API SPECIFICATIONS

### Configuration Endpoint
```
GET /api/configuration/variant-builder
```

**Response:**
```json
{
    "success": true,
    "data": {
        "maxImagesPerVariant": 10,
        "maxDuplicateCount": 50,
        "allowedImageFormats": ["image/jpeg", "image/png", "image/webp"],
        "maxImageSizeBytes": 5242880,
        "skuFormat": "{baseSku}-{attributeCodes}",
        "titleFormat": "{productName} - {attributes}",
        "validationRules": {
            "priceMinimum": 0,
            "stockMinimum": 0,
            "weightMinimum": 0,
            "dimensionsRequired": false
        },
        "fieldLabels": {
            "cost": "Cost Price",
            "price": "Selling Price",
            "salePrice": "Offer Price",
            "stock": "Stock Qty",
            "weight": "Net Wt(kg)",
            "length": "L",
            "breadth": "B",
            "height": "H"
        }
    }
}
```

### Attributes Endpoint
```
GET /api/products/{productId}/attributes
```

**Response:**
```json
{
    "success": true,
    "data": [
        {
            "id": "1",
            "name": "size",
            "displayName": "Size",
            "type": "dropdown",
            "required": true,
            "sortOrder": 1,
            "values": [
                {
                    "id": "1",
                    "value": "S",
                    "displayValue": "Small"
                },
                {
                    "id": "2",
                    "value": "M",
                    "displayValue": "Medium"
                },
                {
                    "id": "3",
                    "value": "L",
                    "displayValue": "Large"
                }
            ]
        },
        {
            "id": "2",
            "name": "color",
            "displayName": "Color",
            "type": "dropdown",
            "required": true,
            "sortOrder": 2,
            "values": [
                {
                    "id": "4",
                    "value": "red",
                    "displayValue": "Red"
                },
                {
                    "id": "5",
                    "value": "blue",
                    "displayValue": "Blue"
                }
            ]
        }
    ]
}
```

---

## USAGE EXAMPLE

```typescript
import React from 'react';
import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { VariantBuilder } from './components/admin/variant-builder';
import './components/admin/variant-builder/VariantBuilder.css';

const queryClient = new QueryClient();

function ProductEditPage() {
    const handleVariantsUpdated = (variants) => {
        console.log('Variants updated:', variants);
        // Save to backend or update parent state
    };
    
    return (
        <QueryClientProvider client={queryClient}>
            <VariantBuilder
                productId="123"
                productName="Premium T-Shirt"
                baseSku="TSHIRT-PREMIUM"
                onGenerate={handleVariantsUpdated}
            />
        </QueryClientProvider>
    );
}
```

---

## FINAL CHECKLIST

Before considering the implementation complete, verify:

- [ ] ❌ NO hardcoded labels anywhere
- [ ] ❌ NO hardcoded dropdown options
- [ ] ❌ NO hardcoded limits (max images, etc.)
- [ ] ❌ NO static arrays of values
- [ ] ❌ NO example data
- [ ] ✅ All labels from `config.fieldLabels.*`
- [ ] ✅ All limits from `config.max*`
- [ ] ✅ All validation from `config.validationRules.*`
- [ ] ✅ Attributes from API
- [ ] ✅ Loading states present
- [ ] ✅ Error handling implemented
- [ ] ✅ TypeScript types complete
- [ ] ✅ Responsive design
- [ ] ✅ Accessibility features

---

## SUCCESS CRITERIA

The implementation is successful when:

1. Changing backend config immediately changes UI (no frontend code changes)
2. Adding new attribute in backend shows in dropdown automatically
3. All labels can be changed from backend
4. All limits enforced from backend config
5. No console errors
6. Works on mobile and desktop
7. TypeScript compiles without errors
8. All CRUD operations work
9. Bulk operations work
10. Image upload works

---

**END OF AGENT PROMPT**

This prompt provides everything needed to build a complete, production-ready, API-driven variant builder with zero hardcoded values.
