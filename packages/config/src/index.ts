export const APP_CONSTANTS = {
    DEFAULT_CURRENCY: 'INR',
    DEFAULT_TIMEZONE: 'Asia/Kolkata',
    PAGINATION: {
        DEFAULT_LIMIT: 20,
        MAX_LIMIT: 100,
    },
    TOKEN_EXPIRY: {
        ACCESS: '15m',
        REFRESH: '7d',
    },
};

export const getEnv = (key: string, defaultValue?: string): string => {
    const value = process.env[key] || defaultValue;
    if (value === undefined) {
        throw new Error(`Environment variable ${key} is not defined`);
    }
    return value;
};
