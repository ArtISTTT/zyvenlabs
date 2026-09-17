import { meta as about } from '@content/about';
import { cra } from '@content/cra';
import { eInvoicing } from '@content/e-invoicing';
import { meta as home } from '@content/home';
import type { PageMeta } from '@content/types';

/** The indexable pages, in sitemap order. The 404 page is deliberately not here. */
export const pages: PageMeta[] = [home, cra.meta, eInvoicing.meta, about];
