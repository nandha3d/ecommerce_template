export interface Currency {
    id: number;
    code: string;
    name: string;
    symbol: string;
    symbol_position: 'before' | 'after';
    decimal_places: number;
    exchange_rate: number;
    is_active: boolean;
    is_default: boolean;
}

export interface Timezone {
    id: number;
    name: string;
    identifier: string;
    offset: string;
    is_active: boolean;
    is_default: boolean;
}

export interface GlobalizationContext {
    currency: Currency;
    timezone: Timezone;
    locale: string;
}
