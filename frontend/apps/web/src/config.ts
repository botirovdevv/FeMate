// The one place to change download links. Set `appStore` when the iOS build is live.
export const config = {
  apk: { href: '/download/FeMate.apk', file: 'FeMate.apk', version: '1.0.0', sizeMb: 28.1 },
  appStore: null as string | null,
  github: 'https://github.com/botirovdevv/shenzhen-fintech',
  telegram: 'https://t.me/femate_uz_bot',
  demo: { email: 'aziz@femate.uz', password: 'demo1234' },
  siteUrl:
    process.env.NEXT_PUBLIC_SITE_URL ??
    (process.env.VERCEL_PROJECT_PRODUCTION_URL ? `https://${process.env.VERCEL_PROJECT_PRODUCTION_URL}` : 'http://localhost:3000'),
};
