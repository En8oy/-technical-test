/**
 * PRODUCT: the catalog entity. `parseProduct` turns one raw API item into the shape the app uses,
 * with the specs already parsed (capacity in GB, speeds in MB/s), so screens never read raw attributes.
 */
import { z } from 'zod';

import { normalize } from '@/lib/format';

const apiProductSchema = z.object({
  id: z.string().min(1),
  title: z.string().min(1),
  sku: z.string(),
  price: z.number().nonnegative(),
  listPrice: z.number().nonnegative(),
  discountPercent: z.number(),
  stock: z.number(),
  picture: z.string(),
  rating: z.object({ global: z.number(), total: z.number() }),
  attributes: z.array(z.object({ title: z.string(), value: z.string() })),
});

/** Attribute titles exactly as the API sends them. */
const ATTRIBUTE = {
  capacity: 'Capacidad',
  connection: 'Interface',
  formFactor: 'Factor de Forma',
  read: 'Velocidad de lectura',
  write: 'Velocidad de escritura',
} as const;

export type Product = {
  id: string;
  title: string;
  /** Short title. Always includes the capacity: the same model is sold in several, and they must not look alike */
  name: string;
  brand: string;
  sku: string;
  price: number;
  /** Only when it is higher than `price` */
  listPrice?: number;
  discountPercent: number;
  /** Units available, never negative */
  stock: number;
  picture: string;
  rating: number;
  reviews: number;
  capacity: string;
  capacityGb: number;
  connection: string;
  formFactor: string;
  readMbs?: number;
  writeMbs?: number;
  /** Normalized text used by the search */
  searchText: string;
};

/** "1.92TB" → 1920 · "480 GB" → 480 */
export function parseCapacityGb(text: string): number {
  const match = /([\d.]+)\s*(TB|GB)/i.exec(text);
  if (!match) return 0;
  return Number(match[1]) * (match[2].toUpperCase() === 'TB' ? 1000 : 1);
}

/** "6000 MB/s" → 6000 · "1.000MB/s" and "1,000MB/s" → 1000 */
const parseSpeed = (text: string | undefined) => {
  const value = Number.parseInt((text ?? '').replace(/[.,](?=\d{3})/g, ''), 10);
  return Number.isFinite(value) ? value : undefined;
};

/** Same spelling for queries and products: "1 TB" = "1tb", "PCI Express 4.0" = "pcie 4.0" = "pcie4.0". */
export const searchable = (text: string) =>
  normalize(text)
    .replace(/pci[\s-]?express|pci-e/g, 'pcie')
    .replace(/pcie\s+(?=\d)/g, 'pcie') // otherwise the "5" in "pcie 5" matches almost everything
    .replace(/(\d)\s+(tb|gb|mb)/g, '$1$2');

/**
 * Specs the API has wrong, by SKU. The SC750 is a portable USB drive listed as an internal M.2:
 * without this it was recommended as an upgrade for drives it can't replace.
 */
const CORRECTIONS: Record<string, Partial<Pick<Product, 'connection' | 'formFactor'>>> = {
  'SC750-2000G-CCBK': { connection: 'USB-C', formFactor: 'Externo' },
};

const PREFIX = /^(SSD(\s+Externo)?|Disco Duro para NAS)\s+/i;

/** Returns null for items that don't match the contract, so one bad product can't break the catalog. */
export function parseProduct(raw: unknown): Product | null {
  const parsed = apiProductSchema.safeParse(raw);
  if (!parsed.success) return null;
  const { attributes, rating, listPrice, stock, ...item } = parsed.data;
  const attribute = (title: string) => attributes.find((a) => a.title === title)?.value;
  const model = item.title.split(',')[0].replace(PREFIX, '').trim();
  const capacity = attribute(ATTRIBUTE.capacity) ?? '';
  const name = searchable(model).includes(searchable(capacity)) ? model : `${model} ${capacity}`;
  const { connection, formFactor } = {
    connection: (attribute(ATTRIBUTE.connection) ?? '').replace('PCI Express', 'PCIe'),
    formFactor: attribute(ATTRIBUTE.formFactor) ?? '',
    ...CORRECTIONS[item.sku],
  };
  return {
    ...item,
    name,
    brand: model.split(' ')[0],
    listPrice: listPrice > item.price ? listPrice : undefined,
    stock: Math.max(0, Math.floor(stock)),
    rating: rating.global,
    reviews: rating.total,
    capacity,
    capacityGb: parseCapacityGb(capacity),
    connection,
    formFactor,
    readMbs: parseSpeed(attribute(ATTRIBUTE.read)),
    writeMbs: parseSpeed(attribute(ATTRIBUTE.write)),
    searchText: searchable([item.title, item.sku, capacity, connection, formFactor].join(' ')),
  };
}

export const LOW_STOCK = 5;
export const isSoldOut = (product: Pick<Product, 'stock'>) => product.stock <= 0;

export type PictureSize = 'S' | 'M' | 'L';
/** The CDN serves the same picture in several sizes (the API links to the smallest one). */
export const pictureUrl = (picture: string, size: PictureSize) => picture.replace('/product/S/', `/product/${size}/`);
