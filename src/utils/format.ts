export function formatPKR(amount: number | string): string {
  const num = typeof amount === 'string' ? Number(amount) : amount;
  if (!Number.isFinite(num)) return 'PKR 0';
  return `PKR ${Math.round(num).toLocaleString('en-PK')}`;
}

export function safeImageUrl(url: string | undefined | null): string {
  if (!url) return '';
  if (url.startsWith('/src/assets/images/') || url.startsWith('/assets/')) {
    return url;
  }
  return '';
}
