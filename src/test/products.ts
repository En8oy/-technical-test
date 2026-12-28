import { parseProduct, type Product } from '@/data/product';

/** Raw item as the catalog API sends it. */
export const rawProduct = (over: Record<string, unknown> = {}, specs: Record<string, string> = {}) => ({
  id: 'p1',
  title: 'SSD Kingston NV3 NVMe, 1TB, M.2, PCI Express 4.0, 4000 MB/s Escritura, 6000 MB/s Lectura',
  sku: 'SNV3S/1000G',
  price: 1000,
  listPrice: 1000,
  discountPercent: 0,
  stock: 10,
  picture: 'https://cdn.test/img/product/S/a.jpg',
  rating: { global: 0, total: 0 },
  attributes: Object.entries({
    Capacidad: '1TB',
    Interface: 'PCI Express 4.0',
    'Factor de Forma': 'M.2',
    'Velocidad de lectura': '6000 MB/s',
    ...specs,
  }).map(([title, value]) => ({ title, value })),
  ...over,
});

export const makeProduct = (over: Partial<Product> = {}): Product => ({ ...parseProduct(rawProduct())!, ...over });
