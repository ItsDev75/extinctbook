import { z } from 'zod';
import { PartyType, BusinessUserRole, EntryType } from '@extinctbook/shared-types';

// Auth Schemas
export const requestOtpSchema = z.object({
    phone: z.string().min(10),
});

export const registerSchema = z.object({
    email: z.string().email().optional(),
    password: z.string().min(8).optional(),
    fullName: z.string().min(2),
    phone: z.string().min(10).optional(),
}).refine((data) => {
    return (data.email && data.password) || data.phone;
}, {
    message: "Either email/password or phone must be provided",
    path: ["email", "phone"]
});


export const emailLoginSchema = z.object({
    email: z.string().email(),
    password: z.string(),
});

export const mobileLoginSchema = z.object({
    phone: z.string().min(10),
    otp: z.string().length(6),
});



// Business Schemas
export const createBusinessSchema = z.object({
    name: z.string().min(2),
    currency: z.string().default('INR'),
    timezone: z.string().default('Asia/Kolkata'),
});

// Party Schemas
export const createPartySchema = z.object({
    name: z.string().min(2),
    phone: z.string().optional(),
    type: z.nativeEnum(PartyType),
    opening_balance: z.number().default(0),
    opening_balance_type: z.enum(['debit', 'credit']).optional(),
    notes: z.string().optional(),
});

// Ledger Schemas
export const createLedgerEntrySchema = z.object({
    party_id: z.string().uuid(),
    entry_type: z.nativeEnum(EntryType),
    amount: z.number().positive(),
    entry_date: z.string().datetime().or(z.date()),
    note: z.string().optional(),
    attachment_url: z.string().url().optional(),
});

// Sync Schemas
export const syncPushSchema = z.object({
    changes: z.object({
        parties: z.object({
            created: z.array(z.any()),
            updated: z.array(z.any()),
            deleted: z.array(z.string()),
        }),
        ledger_entries: z.object({
            created: z.array(z.any()),
            updated: z.array(z.any()), // Only for soft deletes really, as entries are immutable
            deleted: z.array(z.string()),
        }),
    }),
    last_pulled_at: z.string().datetime(),
});
