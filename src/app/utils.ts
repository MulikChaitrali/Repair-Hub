export function getBaseUrl(isBrowser: boolean): string {
  if (isBrowser) return '';
  const vercelUrl = (globalThis as any).process?.env?.['VERCEL_URL'];
  if (vercelUrl) return `https://${vercelUrl}`;
  const appUrl = (globalThis as any).process?.env?.['APP_URL'];
  if (appUrl) return appUrl;
  return 'http://localhost:3000';
}
