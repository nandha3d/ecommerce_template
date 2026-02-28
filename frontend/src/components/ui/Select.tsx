import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown, X } from 'lucide-react';

interface Option {
    value: string;
    label: string;
}

interface SelectProps {
    options: Option[];
    value: string;
    onChange: (value: string) => void;
    placeholder?: string;
    label?: string;
    className?: string;
    style?: React.CSSProperties;
    clearable?: boolean;
    disabled?: boolean;
}

export const Select: React.FC<SelectProps> = ({
    options = [],
    value,
    onChange,
    placeholder = 'Select option',
    label,
    className = '',
    style,
    clearable = false,
    disabled = false
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const containerRef = useRef<HTMLDivElement>(null);
    const [dropdownStyle, setDropdownStyle] = useState<React.CSSProperties>({});
    const triggerRef = useRef<HTMLDivElement>(null);

    const selectedOption = options.find(opt => opt.value === value);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                containerRef.current &&
                !containerRef.current.contains(event.target as Node) &&
                !(event.target as Element).closest('.custom-select-portal')
            ) {
                setIsOpen(false);
            }
        };

        // Update dropdown position on scroll/resize
        const updatePosition = () => {
            if (isOpen && triggerRef.current) {
                const rect = triggerRef.current.getBoundingClientRect();
                setDropdownStyle({
                    position: 'fixed',
                    top: `${rect.bottom + 4}px`,
                    left: `${rect.left}px`,
                    width: `${rect.width}px`,
                    maxHeight: '200px',
                    zIndex: 9999,
                });
            }
        };

        if (isOpen) {
            updatePosition();
            window.addEventListener('scroll', updatePosition, true);
            window.addEventListener('resize', updatePosition);
        }

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
            window.removeEventListener('scroll', updatePosition, true);
            window.removeEventListener('resize', updatePosition);
        };
    }, [isOpen]);

    return (
        <div className={`custom-select-container ${className}`} ref={containerRef} style={style}>
            {label && <label className="label">{label}</label>}
            <div
                ref={triggerRef}
                className={`custom-select-trigger ${isOpen ? 'open' : ''} ${disabled ? 'disabled' : ''}`}
                onClick={() => !disabled && setIsOpen(!isOpen)}
                style={{
                    opacity: disabled ? 0.6 : 1,
                    cursor: disabled ? 'not-allowed' : 'pointer',
                    backgroundColor: disabled ? 'var(--bg-main)' : undefined
                }}
            >
                <span style={{ flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {selectedOption ? selectedOption.label : placeholder}
                </span>
                <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {clearable && value && (
                        <X
                            size={14}
                            className="select-clear-icon"
                            onClick={(e) => {
                                e.stopPropagation();
                                onChange('');
                                setIsOpen(false);
                            }}
                            style={{ cursor: 'pointer', opacity: 0.6 }}
                        />
                    )}
                    <ChevronDown
                        size={18}
                        className={`chevron ${isOpen ? 'rotated' : ''}`}
                    />
                </div>
            </div>

            {isOpen && createPortal(
                <div
                    className="custom-select-options custom-select-portal"
                    style={{
                        ...dropdownStyle,
                        background: 'var(--bg-card)',
                        border: '1px solid var(--border-strong)',
                        borderRadius: '6px',
                        boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
                        overflowY: 'auto'
                    }}
                >
                    {options.map(option => (
                        <div
                            key={option.value}
                            className={`custom-select-option ${option.value === value ? 'selected' : ''}`}
                            onClick={() => {
                                onChange(option.value);
                                setIsOpen(false);
                            }}
                            style={{ padding: '8px 12px', cursor: 'pointer', fontSize: '0.9rem' }}
                            onMouseEnter={(e) => e.currentTarget.style.background = 'var(--bg-surface-hover)'}
                            onMouseLeave={(e) => e.currentTarget.style.background = option.value === value ? 'var(--primary-light)' : 'transparent'}
                        >
                            {option.label}
                        </div>
                    ))}
                    {options.length === 0 && (
                        <div className="custom-select-option-empty" style={{ padding: '8px 12px', color: 'var(--text-muted)' }}>
                            No options available
                        </div>
                    )}
                </div>,
                document.body
            )}
        </div>
    );
};
