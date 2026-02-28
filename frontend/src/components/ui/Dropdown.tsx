import React, { useState, useRef, useEffect } from 'react';
import { createPortal } from 'react-dom';
import { ChevronDown } from 'lucide-react';

interface DropdownItem {
    label: string;
    value: string;
    icon?: React.ReactNode;
    onClick?: () => void;
}

interface DropdownProps {
    trigger: React.ReactNode;
    items?: DropdownItem[];
    children?: React.ReactNode;
    className?: string;
    align?: 'left' | 'right';
    width?: string | number;
}

export const Dropdown: React.FC<DropdownProps> = ({
    trigger,
    items,
    children,
    className = '',
    align = 'left',
    width = 'auto'
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const triggerRef = useRef<HTMLDivElement>(null);
    const dropdownRef = useRef<HTMLDivElement>(null);
    const [position, setPosition] = useState<React.CSSProperties>({});

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (
                triggerRef.current && !triggerRef.current.contains(event.target as Node) &&
                dropdownRef.current && !dropdownRef.current.contains(event.target as Node)
            ) {
                setIsOpen(false);
            }
        };

        const updatePosition = () => {
            if (isOpen && triggerRef.current) {
                const rect = triggerRef.current.getBoundingClientRect();
                setPosition({
                    position: 'fixed',
                    top: `${rect.bottom + 6}px`,
                    left: align === 'right' ? undefined : `${rect.left}px`,
                    right: align === 'right' ? `${window.innerWidth - rect.right}px` : undefined,
                    width: width === 'auto' ? 'auto' : typeof width === 'number' ? `${width}px` : width,
                    minWidth: `${rect.width}px`,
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
    }, [isOpen, align, width]);

    return (
        <div className={className} ref={triggerRef} style={{ position: 'relative' }}>
            <div onClick={() => setIsOpen(!isOpen)} style={{ cursor: 'pointer' }}>
                {trigger}
            </div>

            {isOpen && createPortal(
                <div
                    ref={dropdownRef}
                    className="custom-select-options"
                    style={position}
                >
                    {items ? (
                        items.map((item, index) => (
                            <div
                                key={`${item.value}-${index}`}
                                className="custom-select-option"
                                onClick={() => {
                                    item.onClick?.();
                                    setIsOpen(false);
                                }}
                            >
                                {item.icon && (
                                    <span style={{ display: 'inline-flex', alignItems: 'center', marginRight: 'var(--space-sm)' }}>
                                        {item.icon}
                                    </span>
                                )}
                                {item.label}
                            </div>
                        ))
                    ) : (
                        <div onClick={() => setIsOpen(false)}>
                            {children}
                        </div>
                    )}
                    {items && items.length === 0 && (
                        <div className="custom-select-option-empty">
                            No options available
                        </div>
                    )}
                </div>,
                document.body
            )}
        </div>
    );
};
