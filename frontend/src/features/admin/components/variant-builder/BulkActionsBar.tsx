import React, { useState } from 'react';
import { Check, X, Trash2 } from 'lucide-react';
import { Button } from '../../../../components/ui/Button';
import type { BuilderConfig } from './types';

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
        <div className="bulk-actions-right">
            <div className="flex-center" style={{ gap: '8px', marginRight: '16px', borderRight: '1px solid var(--border)', paddingRight: '16px' }}>
                <span className="font-bold text-sm text-primary">{selectedCount} selected</span>
                <Button variant="ghost" size="sm" onClick={onDeselectAll}>
                    Deselect
                </Button>
            </div>

            <Button variant="primary" size="sm" leftIcon={<Check size={12} />} onClick={onActivate}>
                Activate
            </Button>
            <Button variant="secondary" size="sm" leftIcon={<X size={12} />} onClick={onDeactivate}>
                Deactivate
            </Button>

            {showPriceInput ? (
                <div className="input-wrapper">
                    <input
                        type="number"
                        value={bulkPrice}
                        onChange={(e) => setBulkPrice(e.target.value)}
                        placeholder="Price"
                        min={config.validationRules.priceMinimum}
                    />
                    <Button variant="ghost" size="sm" onClick={() => { onUpdatePrice(bulkPrice); setShowPriceInput(false); }}>
                        <Check size={12} className="text-success" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowPriceInput(false)}>
                        <X size={12} className="text-error" />
                    </Button>
                </div>
            ) : (
                <Button variant="outline" size="sm" onClick={() => setShowPriceInput(true)}>
                    Set Price
                </Button>
            )}

            {showStockInput ? (
                <div className="input-wrapper">
                    <input
                        type="number"
                        value={bulkStock}
                        onChange={(e) => setBulkStock(e.target.value)}
                        placeholder="Stock"
                        min={config.validationRules.stockMinimum}
                    />
                    <Button variant="ghost" size="sm" onClick={() => { onUpdateStock(parseInt(bulkStock)); setShowStockInput(false); }}>
                        <Check size={12} className="text-success" />
                    </Button>
                    <Button variant="ghost" size="sm" onClick={() => setShowStockInput(false)}>
                        <X size={12} className="text-error" />
                    </Button>
                </div>
            ) : (
                <Button variant="outline" size="sm" onClick={() => setShowStockInput(true)}>
                    Set Stock
                </Button>
            )}

            <Button variant="danger" size="sm" leftIcon={<Trash2 size={12} />} onClick={onDelete}>
                Delete
            </Button>
        </div>
    );
};

export default BulkActionsBar;
