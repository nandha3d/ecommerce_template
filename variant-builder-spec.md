# E-Commerce Product Variant Builder - Technical Specification

## Overview
This document provides strict technical specifications for building a dynamic product variant creation interface. **ALL data MUST be fetched from backend APIs. ZERO hardcoded values are permitted.**

---

## CRITICAL RULES - READ FIRST

### ⚠️ ABSOLUTE PROHIBITIONS
1. **NO HARDCODED VALUES** - Every dropdown option, label, field name, and value MUST come from API
2. **NO STATIC ARRAYS** - Do not create arrays like `['1KG', '2KG', '5KG']` in frontend code
3. **NO EXAMPLE DATA** - Do not use placeholder text like "Whey Protein" or "Chocolate" 
4. **NO MAGIC NUMBERS** - All limits (max images, max duplicates, etc.) must be from configuration API
5. **NO ASSUMED FIELD NAMES** - Attribute names like "Weight", "Flavor" must come from backend

### ✅ MANDATORY PRACTICES
1. All data fetched via API calls before rendering
2. Loading states shown while fetching data
3. Error handling for failed API calls
4. Null/undefined checks for all backend data
5. Dynamic rendering based on API response structure

---

## API Endpoints Required

### 1. Get Product Base Information
**Endpoint:** `GET /api/products/{productId}`

**Response Structure:**
```json
{
  "id": "string",
  "name": "string",
  "baseSku": "string",
  "basePrice": "number",
  "baseCost": "number",
  "baseWeight": "number",
  "baseDimensions": {
    "length": "number",
    "breadth": "number",
    "height": "number"
  }
}
```

**Usage:** 
- Use `name` for generating variant titles
- Use `baseSku` as prefix for variant SKU generation
- Use base pricing as default for new variants

---

### 2. Get Available Attributes Configuration
**Endpoint:** `GET /api/products/{productId}/attributes`

**Response Structure:**
```json
{
  "attributes": [
    {
      "id": "string",
      "name": "string",
      "displayName": "string",
      "type": "dropdown|text|number",
      "required": "boolean",
      "sortOrder": "number",
      "values": [
        {
          "id": "string",
          "value": "string",
          "displayValue": "string"
        }
      ]
    }
  ]
}
```

**Usage:**
- Loop through `attributes` array to render dropdowns
- Use `displayName` for labels (NOT hardcoded "Weight", "Flavor", etc.)
- Use `values` array to populate dropdown options
- Sort by `sortOrder` before rendering
- Show/hide based on `required` flag

**Critical Implementation:**
```javascript
// ✅ CORRECT - Dynamic from API
attributes.map(attr => (
  <Select label={attr.displayName}>
    {attr.values.map(val => (
      <option key={val.id} value={val.value}>
        {val.displayValue}
      </option>
    ))}
  </Select>
))

// ❌ WRONG - Hardcoded
<Select label="Weight">
  <option value="1kg">1 KG</option>
  <option value="2kg">2 KG</option>
</Select>
```

---

### 3. Get Existing Variants
**Endpoint:** `GET /api/products/{productId}/variants`

**Response Structure:**
```json
{
  "variants": [
    {
      "id": "string",
      "title": "string",
      "sku": "string",
      "attributeValues": {
        "attributeId": "valueId"
      },
      "pricing": {
        "cost": "number",
        "price": "number",
        "salePrice": "number|null"
      },
      "inventory": {
        "stock": "number"
      },
      "shipping": {
        "weight": "number",
        "dimensions": {
          "length": "number",
          "breadth": "number",
          "height": "number"
        }
      },
      "images": ["string"],
      "isActive": "boolean",
      "createdAt": "string",
      "updatedAt": "string"
    }
  ]
}
```

**Usage:**
- Populate existing variant cards from this data
- Use `attributeValues` object to pre-select dropdowns
- Map attribute IDs to values from attributes configuration API

---

### 4. Create Variant
**Endpoint:** `POST /api/products/{productId}/variants`

**Request Body:**
```json
{
  "attributeValues": {
    "attributeId": "valueId"
  },
  "pricing": {
    "cost": "number",
    "price": "number",
    "salePrice": "number|null"
  },
  "inventory": {
    "stock": "number"
  },
  "shipping": {
    "weight": "number",
    "dimensions": {
      "length": "number",
      "breadth": "number",
      "height": "number"
    }
  },
  "images": ["string"],
  "isActive": "boolean"
}
```

**Response:** Returns created variant with auto-generated `id`, `sku`, and `title`

---

### 5. Update Variant
**Endpoint:** `PUT /api/products/{productId}/variants/{variantId}`

**Request Body:** Same as Create Variant

**Response:** Returns updated variant object

---

### 6. Delete Variant
**Endpoint:** `DELETE /api/products/{productId}/variants/{variantId}`

**Response:** 
```json
{
  "success": "boolean",
  "message": "string"
}
```

---

### 7. Duplicate Variant
**Endpoint:** `POST /api/products/{productId}/variants/{variantId}/duplicate`

**Request Body:**
```json
{
  "count": "number"
}
```

**Response:**
```json
{
  "variants": ["array of newly created variant objects"]
}
```

**Backend Responsibility:**
- Auto-generate unique SKUs for duplicates
- Copy all fields including images
- Return complete variant objects

---

### 8. Bulk Update Variants
**Endpoint:** `PATCH /api/products/{productId}/variants/bulk`

**Request Body:**
```json
{
  "variantIds": ["string"],
  "updates": {
    "isActive": "boolean|null",
    "pricing": {
      "cost": "number|null",
      "price": "number|null",
      "salePrice": "number|null"
    }
  }
}
```

**Usage:** For bulk activate/deactivate, bulk pricing updates

---

### 9. Bulk Delete Variants
**Endpoint:** `DELETE /api/products/{productId}/variants/bulk`

**Request Body:**
```json
{
  "variantIds": ["string"]
}
```

---

### 10. Get Configuration Settings
**Endpoint:** `GET /api/configuration/variant-builder`

**Response Structure:**
```json
{
  "maxImagesPerVariant": "number",
  "maxDuplicateCount": "number",
  "allowedImageFormats": ["string"],
  "maxImageSizeBytes": "number",
  "skuFormat": "string",
  "titleFormat": "string",
  "validationRules": {
    "priceMinimum": "number",
    "stockMinimum": "number",
    "weightMinimum": "number",
    "dimensionsRequired": "boolean"
  },
  "fieldLabels": {
    "cost": "string",
    "price": "string",
    "salePrice": "string",
    "stock": "string",
    "weight": "string",
    "length": "string",
    "breadth": "string",
    "height": "string"
  }
}
```

**Usage:**
- Use `fieldLabels` for all form field labels (NOT hardcoded "Price", "Cost", etc.)
- Use `maxImagesPerVariant` to limit image uploads
- Use `maxDuplicateCount` to limit duplicate input
- Use `validationRules` for form validation

**Critical Implementation:**
```javascript
// ✅ CORRECT - Labels from API
<Input label={config.fieldLabels.price} />
<Input label={config.fieldLabels.weight} />

// ❌ WRONG - Hardcoded labels
<Input label="Price" />
<Input label="Weight" />
```

---

## Component Architecture

### Data Flow Rules

1. **On Component Mount:**
   ```javascript
   useEffect(() => {
     // Fetch in parallel
     Promise.all([
       fetchProductInfo(productId),
       fetchAttributes(productId),
       fetchExistingVariants(productId),
       fetchConfiguration()
     ]).then(([product, attributes, variants, config]) => {
       // Set state with API data
       setProductData(product);
       setAttributesConfig(attributes);
       setVariants(variants);
       setBuilderConfig(config);
     });
   }, [productId]);
   ```

2. **Render Only After Data Loaded:**
   ```javascript
   if (!productData || !attributesConfig || !builderConfig) {
     return <LoadingSpinner />;
   }
   ```

3. **No Fallback Defaults:**
   ```javascript
   // ❌ WRONG - Using fallback
   const maxImages = config?.maxImagesPerVariant || 10;
   
   // ✅ CORRECT - Wait for config
   if (!config) return null;
   const maxImages = config.maxImagesPerVariant;
   ```

---

## Dynamic Title Generation

### Algorithm
**MUST use backend SKU/title format from configuration API**

```javascript
// Get format from API
const titleFormat = config.titleFormat; // e.g., "{productName} - {attributes}"

// Build title dynamically
function generateVariantTitle(productName, attributeValues, attributesConfig) {
  // Get selected attribute display values
  const attributeParts = Object.entries(attributeValues).map(([attrId, valueId]) => {
    const attribute = attributesConfig.find(a => a.id === attrId);
    const value = attribute.values.find(v => v.id === valueId);
    return value.displayValue;
  });
  
  // Replace placeholders based on format from API
  return titleFormat
    .replace('{productName}', productName)
    .replace('{attributes}', attributeParts.join(' - '));
}
```

**Backend should ideally handle title generation:**
- Send attribute selections to backend
- Backend returns generated title and SKU
- Frontend displays backend-generated values

---

## Dynamic SKU Generation

### Algorithm
**MUST use backend SKU format from configuration API**

```javascript
const skuFormat = config.skuFormat; // e.g., "{baseSku}-{attributeCodes}"

function generateVariantSku(baseSku, attributeValues, attributesConfig) {
  // Get attribute codes/short values
  const attributeCodes = Object.entries(attributeValues).map(([attrId, valueId]) => {
    const attribute = attributesConfig.find(a => a.id === attrId);
    const value = attribute.values.find(v => v.id === valueId);
    return value.value; // Use value code, not display value
  });
  
  return skuFormat
    .replace('{baseSku}', baseSku)
    .replace('{attributeCodes}', attributeCodes.join('-'));
}
```

**Recommended Approach:**
- Backend generates SKU on variant create/update
- Frontend shows preview but backend is source of truth
- Validate SKU uniqueness via API

---

## Form Field Rendering

### Dynamic Pricing/Inventory Section

```javascript
// ✅ CORRECT - All fields from config
function PricingSection({ config, value, onChange }) {
  const fields = [
    { key: 'cost', label: config.fieldLabels.cost, type: 'number' },
    { key: 'price', label: config.fieldLabels.price, type: 'number' },
    { key: 'salePrice', label: config.fieldLabels.salePrice, type: 'number' },
    { key: 'stock', label: config.fieldLabels.stock, type: 'number' }
  ];

  return (
    <div className="grid grid-cols-2 gap-4">
      {fields.map(field => (
        <Input
          key={field.key}
          label={field.label}
          type={field.type}
          value={value[field.key]}
          onChange={(e) => onChange(field.key, e.target.value)}
          min={config.validationRules[`${field.key}Minimum`]}
        />
      ))}
    </div>
  );
}

// ❌ WRONG - Hardcoded fields
<Input label="Cost" />
<Input label="Price" />
<Input label="Stock" />
```

---

## Variant Card Structure

### Component Hierarchy

```
VariantCard
├── Header
│   ├── VariantNumber (from index + 1, NOT hardcoded)
│   ├── VariantTitle (generated dynamically)
│   ├── VariantID (from API)
│   └── ActiveToggle (state from API)
├── AttributeSelectors (loop from attributesConfig API)
│   └── For each attribute:
│       ├── Label (from attribute.displayName)
│       └── Dropdown (options from attribute.values)
├── SKUField (generated or from API)
├── PricingSection (fields from config API)
├── ShippingSection (fields from config API)
├── ImageGallery
│   └── MaxImages (from config.maxImagesPerVariant)
└── Actions
    ├── DuplicateButton
    └── DeleteButton
```

---

## State Management

### Required State Variables

```javascript
// From APIs
const [productData, setProductData] = useState(null);
const [attributesConfig, setAttributesConfig] = useState(null);
const [variants, setVariants] = useState([]);
const [builderConfig, setBuilderConfig] = useState(null);

// UI State
const [selectedVariants, setSelectedVariants] = useState([]);
const [isLoading, setIsLoading] = useState(true);
const [errors, setErrors] = useState({});
```

### Variant State Structure

```javascript
const variantState = {
  id: null, // null for new, string for existing
  attributeValues: {}, // { attributeId: valueId }
  pricing: {
    cost: 0,
    price: 0,
    salePrice: null
  },
  inventory: {
    stock: 0
  },
  shipping: {
    weight: 0,
    dimensions: { length: 0, breadth: 0, height: 0 }
  },
  images: [],
  isActive: true
};
```

---

## Validation Rules

### Client-Side Validation (from config API)

```javascript
function validateVariant(variant, config) {
  const errors = {};
  
  // Validate based on config.validationRules
  if (variant.pricing.price < config.validationRules.priceMinimum) {
    errors.price = `Minimum price is ${config.validationRules.priceMinimum}`;
  }
  
  if (variant.pricing.price < variant.pricing.cost) {
    errors.price = 'Price cannot be less than cost';
  }
  
  if (variant.inventory.stock < config.validationRules.stockMinimum) {
    errors.stock = `Minimum stock is ${config.validationRules.stockMinimum}`;
  }
  
  if (config.validationRules.dimensionsRequired) {
    if (!variant.shipping.dimensions.length || 
        !variant.shipping.dimensions.breadth || 
        !variant.shipping.dimensions.height) {
      errors.dimensions = 'All dimensions are required';
    }
  }
  
  // Check required attributes from attributesConfig
  const requiredAttributes = attributesConfig.filter(a => a.required);
  requiredAttributes.forEach(attr => {
    if (!variant.attributeValues[attr.id]) {
      errors[attr.id] = `${attr.displayName} is required`;
    }
  });
  
  return errors;
}
```

### Server-Side Validation
- Backend MUST validate all inputs
- Check SKU uniqueness
- Validate attribute value IDs exist
- Verify price logic
- Return detailed error messages

---

## Duplicate Functionality

### Implementation Flow

1. User clicks duplicate icon on variant card
2. Show modal with input field
3. Input validation:
   ```javascript
   const maxCount = builderConfig.maxDuplicateCount;
   if (count > maxCount) {
     alert(`Maximum ${maxCount} duplicates allowed`); // Get message from API
     return;
   }
   ```
4. Call API: `POST /api/products/{productId}/variants/{variantId}/duplicate`
5. Backend returns array of new variants with auto-generated SKUs
6. Frontend adds new variants to state
7. Close modal and scroll to first new variant

**Critical:** 
- Backend handles SKU generation for duplicates
- Frontend does NOT attempt to generate SKU suffixes
- All duplicate logic on backend

---

## Bulk Operations

### Bulk Selection

```javascript
const [selectedVariantIds, setSelectedVariantIds] = useState([]);

function handleSelectAll() {
  if (selectedVariantIds.length === variants.length) {
    setSelectedVariantIds([]); // Deselect all
  } else {
    setSelectedVariantIds(variants.map(v => v.id)); // Select all
  }
}

function handleSelectVariant(variantId) {
  setSelectedVariantIds(prev => 
    prev.includes(variantId)
      ? prev.filter(id => id !== variantId)
      : [...prev, variantId]
  );
}
```

### Bulk Actions Bar (Conditional Rendering)

```javascript
{selectedVariantIds.length > 0 && (
  <BulkActionsBar>
    <span>{selectedVariantIds.length} selected</span>
    <Button onClick={handleBulkActivate}>Activate</Button>
    <Button onClick={handleBulkDeactivate}>Deactivate</Button>
    <Button onClick={handleBulkDelete}>Delete</Button>
  </BulkActionsBar>
)}
```

---

## Image Handling

### Image Upload Flow

1. Check max images: `builderConfig.maxImagesPerVariant`
2. Validate format: `builderConfig.allowedImageFormats`
3. Validate size: `builderConfig.maxImageSizeBytes`
4. Upload to server (get image URL)
5. Add URL to variant.images array

```javascript
async function handleImageUpload(file, variantIndex) {
  // Validation
  if (variants[variantIndex].images.length >= builderConfig.maxImagesPerVariant) {
    alert(`Maximum ${builderConfig.maxImagesPerVariant} images allowed`);
    return;
  }
  
  if (!builderConfig.allowedImageFormats.includes(file.type)) {
    alert(`Allowed formats: ${builderConfig.allowedImageFormats.join(', ')}`);
    return;
  }
  
  if (file.size > builderConfig.maxImageSizeBytes) {
    alert(`Maximum size: ${builderConfig.maxImageSizeBytes / 1024 / 1024}MB`);
    return;
  }
  
  // Upload
  const formData = new FormData();
  formData.append('image', file);
  
  const response = await fetch('/api/upload/image', {
    method: 'POST',
    body: formData
  });
  
  const { imageUrl } = await response.json();
  
  // Add to variant
  updateVariant(variantIndex, 'images', [...variants[variantIndex].images, imageUrl]);
}
```

---

## Error Handling

### API Error Handling

```javascript
async function createVariant(variantData) {
  try {
    const response = await fetch(`/api/products/${productId}/variants`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(variantData)
    });
    
    if (!response.ok) {
      const error = await response.json();
      throw new Error(error.message || 'Failed to create variant');
    }
    
    const newVariant = await response.json();
    setVariants(prev => [...prev, newVariant]);
    
  } catch (error) {
    setErrors(prev => ({
      ...prev,
      [variantIndex]: error.message
    }));
  }
}
```

### Display Errors

```javascript
{errors[variantIndex] && (
  <Alert variant="error">
    {errors[variantIndex]}
  </Alert>
)}
```

---

## Loading States

### Component Level Loading

```javascript
function VariantBuilder() {
  const [isLoading, setIsLoading] = useState(true);
  const [isSaving, setIsSaving] = useState(false);
  
  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <LoadingSpinner />
        <span>Loading variant builder...</span>
      </div>
    );
  }
  
  return (
    <div>
      {/* Variant cards */}
      {isSaving && <LoadingOverlay message="Saving variants..." />}
    </div>
  );
}
```

---

## Responsive Design Requirements

### Breakpoints
- Get from configuration or use standard: 640px, 768px, 1024px, 1280px

### Layout Adjustments
- **Mobile (< 768px):** Single column, stacked fields
- **Tablet (768px - 1024px):** 2-column grid for pricing/shipping
- **Desktop (> 1024px):** 3-column grid, compact variant cards

### Touch Targets
- Minimum 44px x 44px for mobile (from accessibility config if available)

---

## Accessibility Requirements

### Keyboard Navigation
- All interactive elements must be keyboard accessible
- Tab order must be logical
- Support Enter to submit, Escape to cancel

### ARIA Labels
```javascript
<button 
  aria-label={`Delete variant ${variant.id}`}
  onClick={() => handleDelete(variant.id)}
>
  <TrashIcon />
</button>

<Select 
  aria-label={attribute.displayName}
  aria-required={attribute.required}
>
  {/* options */}
</Select>
```

### Screen Reader Support
- Announce loading states
- Announce success/error messages
- Proper heading hierarchy

---

## Performance Optimization

### Virtualization
- If > 50 variants, implement virtual scrolling
- Only render visible variant cards
- Use libraries like react-window or react-virtual

### Debouncing
- Debounce auto-save by 500ms (get from config)
- Debounce SKU generation preview
- Debounce search/filter inputs

### Memoization
```javascript
const attributeOptions = useMemo(() => {
  return attributesConfig.map(attr => ({
    label: attr.displayName,
    options: attr.values.map(v => ({
      value: v.id,
      label: v.displayValue
    }))
  }));
}, [attributesConfig]);
```

---

## Testing Requirements

### Unit Tests
- Test variant title generation with various attribute combinations
- Test SKU generation logic
- Test validation functions
- Test state updates

### Integration Tests
- Test API calls with mock server
- Test form submission flow
- Test bulk operations
- Test duplicate functionality

### E2E Tests
- Test complete variant creation flow
- Test editing existing variants
- Test deletion with confirmation
- Test image upload

---

## Security Considerations

### Input Sanitization
- Sanitize all user inputs before sending to backend
- Validate file types for image uploads
- Prevent XSS in dynamic text rendering

### Authentication
- All API calls must include authentication token
- Handle 401/403 errors appropriately
- Redirect to login if token expired

### Authorization
- Check user permissions for:
  - Creating variants
  - Editing variants
  - Deleting variants
  - Bulk operations

---

## Deployment Checklist

### Pre-Deployment
- [ ] All API endpoints documented and tested
- [ ] Configuration API returns all required fields
- [ ] Error messages are user-friendly
- [ ] Loading states implemented everywhere
- [ ] No hardcoded values in codebase
- [ ] Responsive design tested on all breakpoints
- [ ] Accessibility audit passed
- [ ] Performance tested with 100+ variants

### Post-Deployment
- [ ] Monitor API error rates
- [ ] Track variant creation success rates
- [ ] Gather user feedback
- [ ] Monitor performance metrics

---

## Code Review Checklist

**Before approving pull request, verify:**

- [ ] ❌ NO hardcoded dropdown options
- [ ] ❌ NO hardcoded field labels
- [ ] ❌ NO example data in code
- [ ] ❌ NO magic numbers (max images, etc.)
- [ ] ❌ NO static attribute names
- [ ] ✅ All data from API calls
- [ ] ✅ Loading states present
- [ ] ✅ Error handling implemented
- [ ] ✅ Null checks for API data
- [ ] ✅ Configuration API used for limits
- [ ] ✅ Dynamic rendering based on API structure
- [ ] ✅ Backend generates SKU/titles
- [ ] ✅ Validation rules from config
- [ ] ✅ Field labels from config

---

## Common Mistakes to Avoid

### ❌ WRONG: Hardcoding attribute options
```javascript
const weightOptions = ['1KG', '2KG', '5KG'];
```

### ✅ CORRECT: Fetch from API
```javascript
const weightAttribute = attributesConfig.find(a => a.id === 'weight_attr_id');
const weightOptions = weightAttribute.values.map(v => v.displayValue);
```

---

### ❌ WRONG: Hardcoding field labels
```javascript
<Input label="Price" />
```

### ✅ CORRECT: Use config
```javascript
<Input label={builderConfig.fieldLabels.price} />
```

---

### ❌ WRONG: Frontend SKU generation
```javascript
const sku = `${baseSku}-${weight}-${flavor}`;
```

### ✅ CORRECT: Backend generates
```javascript
// Send to backend
const response = await createVariant({ attributeValues: {...} });
const sku = response.sku; // Backend generated
```

---

### ❌ WRONG: Assuming attribute names
```javascript
if (attribute.name === 'Weight') {
  // Special handling
}
```

### ✅ CORRECT: Use attribute IDs
```javascript
if (attribute.id === 'weight_attr_id') {
  // Special handling
}
```

---

### ❌ WRONG: Default fallbacks
```javascript
const maxImages = config?.maxImages || 10;
```

### ✅ CORRECT: Wait for config
```javascript
if (!config) return <Loading />;
const maxImages = config.maxImages;
```

---

## Summary

**Golden Rules:**
1. **Fetch everything from backend** - attributes, labels, limits, validation rules
2. **Never hardcode** - not even "helpful" examples
3. **Backend is source of truth** - for SKU, titles, validation
4. **Load before render** - wait for all config/data before showing UI
5. **Validate everything** - client-side using config rules, server-side always

**Data Flow:**
```
API Configuration → Component State → Dynamic Rendering → User Input → API Submission → Backend Processing → Response → UI Update
```

**Remember:** If you're typing a value that could come from a database, it should be coming from an API instead.

---

## Support & Maintenance

### Documentation Links
- API documentation: `{API_DOCS_URL}` (from config)
- User guide: `{USER_GUIDE_URL}` (from config)
- Support contact: `{SUPPORT_EMAIL}` (from config)

### Version Tracking
- Configuration API should include version number
- Frontend should log configuration version being used
- Track compatibility between frontend and backend versions

---

**END OF SPECIFICATION**

*This document must be followed strictly. Any deviation requiring hardcoded values indicates missing backend API endpoints that must be implemented first.*
