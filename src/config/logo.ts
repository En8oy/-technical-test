/** Logo images. Apart from brand.ts because app.config.ts reads that file in Node, which can't load images. */
export const logo = {
  /** Includes the name */
  full: { source: require('../../assets/brand/logo.svg') as number, ratio: 265 / 57 },
  mark: { source: require('../../assets/brand/logo-mark.svg') as number, ratio: 40 / 57 },
};
