export enum BusinessUserRole {
    OWNER = 'owner',
    ACCOUNTANT = 'accountant',
    STAFF = 'staff',
}

export enum PartyType {
    CUSTOMER = 'customer',
    SUPPLIER = 'supplier',
}

export enum EntryType {
    DEBIT = 'debit',
    CREDIT = 'credit',
}

export enum AuditAction {
    CREATE = 'create',
    UPDATE = 'update',
    DELETE = 'delete',
}

export interface User {
    id: string;
    full_name?: string;
    phone?: string;
    email?: string;
    password_hash?: string;
    is_active: boolean;
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
}

export interface Business {
    id: string;
    name: string;
    owner_id: string;
    currency: string;
    timezone: string;
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
}

export interface BusinessUser {
    id: string;
    business_id: string;
    user_id: string;
    role: BusinessUserRole;
    created_at: Date;
    deleted_at?: Date;
}

export interface Party {
    id: string;
    business_id: string;
    name: string;
    phone?: string;
    type: PartyType;
    opening_balance: number;
    opening_balance_type?: string;
    notes?: string;
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
}

export interface LedgerEntry {
    id: string;
    business_id: string;
    party_id: string;
    entry_type: EntryType;
    amount: number;
    entry_date: Date;
    note?: string;
    attachment_url?: string;
    created_by?: string;
    created_at: Date;
    updated_at: Date;
    deleted_at?: Date;
}

export interface AuditLog {
    id: string;
    business_id: string;
    entity_type: string;
    entity_id: string;
    action: string;
    old_data?: any;
    new_data?: any;
    performed_by?: string;
    performed_at: Date;
}

export interface SyncLog {
    id: string;
    business_id: string;
    user_id: string;
    last_pulled_at: Date;
    created_at: Date;
}
