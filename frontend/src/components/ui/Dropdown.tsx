import React, { useState, useRef, useEffect } from 'react';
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
    contentClassName?: string;
    align?: 'left' | 'right';
    width?: string | number;
}

export const Dropdown: React.FC<DropdownProps> = ({
    trigger,
    items,
    children,
    className = '',
    contentClassName = '',
    align = 'left',
    width = 'auto'
}) => {
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        const handleClickOutside = (event: MouseEvent) => {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
                setIsOpen(false);
            }
        };

        document.addEventListener('mousedown', handleClickOutside);
        return () => {
            document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []);

    const toggleDropdown = () => setIsOpen(!isOpen);

    return (
        <div className={`relative ${className}`} ref={dropdownRef}>
            <div onClick={toggleDropdown} className="cursor-pointer">
                {trigger}
            </div>

            {isOpen && (
                <div
                    className={`absolute mt-2 rounded-md shadow-lg bg-surface border border-border-strong overflow-hidden ${contentClassName}`}
                    style={{
                        zIndex: 'var(--z-dropdown)',
                        top: '100%',
                        [align]: 0,
                        width: width,
                        minWidth: 'max-content'
                    }}
                >
                    {items ? (
                        <div className="py-1">
                            {items.map((item, index) => (
                                <button
                                    key={`${item.value}-${index}`}
                                    className="w-full text-left px-4 py-2 text-sm text-text-main hover:bg-neutral transition-colors flex items-center gap-2"
                                    onClick={() => {
                                        item.onClick?.();
                                        setIsOpen(false);
                                    }}
                                >
                                    {item.icon && <span className="w-4 h-4">{item.icon}</span>}
                                    {item.label}
                                </button>
                            ))}
                        </div>
                    ) : (
                        <div onClick={() => setIsOpen(false)}>
                            {children}
                        </div>
                    )}
                </div>
            )}
        </div>
    );
};
