/**
 * Regional Configuration Utility
 * Centralizes currency and locale settings to support multi-country expansion.
 * To expand to a new country (e.g., USA), simply update these constants 
 * or pull them from a per-user setting in the database.
 */

export const REGIONAL_CONFIG = {
  currency: 'GBP',
  locale: 'en-GB',
  symbol: '£',
};

/**
 * Formats a numeric value into a regional currency string.
 * @param amount - The numeric value to format
 * @param includeSymbol - Whether to include the currency symbol (e.g. £)
 */
export function formatCurrency(amount: number, includeSymbol: boolean = true): string {
  const formatted = new Intl.NumberFormat(REGIONAL_CONFIG.locale, {
    style: includeSymbol ? 'currency' : 'decimal',
    currency: REGIONAL_CONFIG.currency,
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount);

  return formatted;
}

/**
 * Helper to get the current currency symbol.
 */
export function getCurrencySymbol(): string {
  return REGIONAL_CONFIG.symbol;
}
