/** تنظیمات عمومی سایت — دامنه اصلی: beyondai.ir */

export const SITE = {
  name: 'BeyondAI',
  domain: process.env.NEXT_PUBLIC_SITE_DOMAIN || 'beyondai.ir',
  supportEmail: process.env.NEXT_PUBLIC_SUPPORT_EMAIL || 'tuhgf01@gmail.com',
  telegram: process.env.NEXT_PUBLIC_TELEGRAM_URL || '',
  whatsapp: process.env.NEXT_PUBLIC_WHATSAPP_URL || '',
  adminEmail: process.env.ADMIN_EMAILS?.split(',')[0]?.trim() || 'tuhgf01@gmail.com',
};

export function siteUrl() {
  return (
    process.env.NEXT_PUBLIC_SITE_URL ||
    `https://${SITE.domain}`
  ).replace(/\/$/, '');
}

export function hasQuickChat() {
  return Boolean(SITE.telegram || SITE.whatsapp);
}
