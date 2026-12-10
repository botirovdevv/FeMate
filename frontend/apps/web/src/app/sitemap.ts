import type { MetadataRoute } from 'next';
import { config } from '@/config';
import { LOCALES } from '@/i18n';

export const dynamic = 'force-static';

export default function sitemap(): MetadataRoute.Sitemap {
  return LOCALES.map((l) => ({
    url: `${config.siteUrl}/${l}/`,
    alternates: { languages: Object.fromEntries(LOCALES.map((x) => [x, `${config.siteUrl}/${x}/`])) },
  }));
}
