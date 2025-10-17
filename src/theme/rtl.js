/**
 * RTL Support Configuration
 * Creates Emotion cache for RTL/LTR support
 */

import createCache from '@emotion/cache';
import { prefixer } from 'stylis';
import rtlPlugin from 'stylis-plugin-rtl';

/**
 * Create RTL Emotion cache
 */
export const cacheRtl = createCache({
  key: 'muirtl',
  stylisPlugins: [prefixer, rtlPlugin],
});

/**
 * Create LTR Emotion cache
 */
export const cacheLtr = createCache({
  key: 'muiltr',
  stylisPlugins: [prefixer],
});

/**
 * Get appropriate cache based on direction
 * @param {'rtl' | 'ltr'} direction
 * @returns Emotion cache
 */
export const getDirectionCache = direction => {
  return direction === 'rtl' ? cacheRtl : cacheLtr;
};

export default {
  cacheRtl,
  cacheLtr,
  getDirectionCache,
};
