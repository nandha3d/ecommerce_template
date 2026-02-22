import { useState } from 'react';
import { Globe, Check } from 'lucide-react';
import { useGlobalization } from '../context/GlobalizationContext';
import * as DropdownMenu from '@radix-ui/react-dropdown-menu';

export const CurrencySwitcher = () => {
    const { currency, currencies, switchCurrency } = useGlobalization();
    const [isOpen, setIsOpen] = useState(false);

    const handleCurrencyChange = async (code: string) => {
        try {
            await switchCurrency(code);
            setIsOpen(false);
        } catch (error) {
            console.error('Currency switch failed:', error);
        }
    };

    return (
        <DropdownMenu.Root open={isOpen} onOpenChange={setIsOpen}>
            <DropdownMenu.Trigger asChild>
                <button className="flex items-center space-x-2 px-3 py-2 hover:bg-gray-100 rounded-lg outline-none">
                    <Globe className="w-5 h-5 text-gray-600" />
                    <span className="text-sm font-medium">{currency?.code || 'USD'}</span>
                </button>
            </DropdownMenu.Trigger>

            <DropdownMenu.Portal>
                <DropdownMenu.Content
                    className="min-w-[200px] bg-white rounded-lg shadow-lg border border-gray-200 p-2 z-50"
                    align="end"
                    sideOffset={5}
                >
                    {currencies.filter(c => c.is_active).map((curr) => (
                        <DropdownMenu.Item
                            key={curr.id}
                            className="flex items-center justify-between px-3 py-2 text-sm rounded hover:bg-gray-100 cursor-pointer outline-none"
                            onSelect={() => handleCurrencyChange(curr.code)}
                        >
                            <div>
                                <div className="font-medium">{curr.code}</div>
                                <div className="text-xs text-gray-500">{curr.name}</div>
                            </div>
                            {currency?.code === curr.code && (
                                <Check className="w-4 h-4 text-primary-600" />
                            )}
                        </DropdownMenu.Item>
                    ))}
                </DropdownMenu.Content>
            </DropdownMenu.Portal>
        </DropdownMenu.Root>
    );
};
