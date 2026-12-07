/**
 * Formateadores estándar de fecha (DD/MM/YYYY) y moneda (es-PE) para ESCALL Control.
 */

export function formatDatePE(value: string | null | undefined): string {
  if (!value) return 'Sin información';
  const trimmed = value.trim();
  if (!trimmed || trimmed === '1900-01-01') return 'Sin información';

  const dtMatch = trimmed.match(
    /^(\d{4})-(\d{2})-(\d{2})(?:[ T](\d{2}:\d{2})(?::\d{2})?(?:[.,]\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/
  );
  if (dtMatch) {
    const [, y, m, d, time] = dtMatch;
    return time ? `${d}/${m}/${y} ${time}` : `${d}/${m}/${y}`;
  }
  return trimmed;
}

export function formatCurrencyPE(
  amount: number | null | undefined,
  currency: string | null | undefined = 'PEN'
): string {
  if (amount === null || amount === undefined || Number.isNaN(amount)) {
    return 'Sin información';
  }
  const symbol = currency === 'USD' ? 'US$' : 'S/';
  return `${symbol} ${new Intl.NumberFormat('es-PE', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(amount)}`;
}
