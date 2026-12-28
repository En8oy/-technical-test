import { parseCapacityGb, parseProduct } from '@/data/product';
import { rawProduct } from '@/test/products';

describe('parseProduct', () => {
  it('extracts name, brand and specs', () => {
    expect(parseProduct(rawProduct())).toMatchObject({
      name: 'Kingston NV3 NVMe 1TB',
      brand: 'Kingston',
      capacityGb: 1000,
      connection: 'PCIe 4.0',
      readMbs: 6000,
      writeMbs: undefined,
      listPrice: undefined,
    });
  });

  it('does not repeat a capacity that is already in the title', () => {
    expect(parseProduct(rawProduct({ title: 'SSD Kingston FURY 1TB NVMe, M.2' }))?.name).toBe('Kingston FURY 1TB NVMe');
  });

  it('rejects items that break the contract and never returns negative stock', () => {
    expect(parseProduct({ id: 'x' })).toBeNull();
    expect(parseProduct(rawProduct({ stock: -3 }))?.stock).toBe(0);
  });

  it('reads speeds with thousands separators and ignores missing ones', () => {
    const read = (text: string) => parseProduct(rawProduct({}, { 'Velocidad de lectura': text }))?.readMbs;
    expect([read('1.000MB/s'), read('1,050 MB/s'), read('No disponible')]).toEqual([1000, 1050, undefined]);
  });

  it('corrects the drive the API lists with the wrong form factor', () => {
    expect(parseProduct(rawProduct({ sku: 'SC750-2000G-CCBK' }))).toMatchObject({
      formFactor: 'Externo',
      connection: 'USB-C',
    });
  });

  it('reads capacities in GB and TB', () => {
    expect([parseCapacityGb('1.92TB'), parseCapacityGb('480 GB'), parseCapacityGb('')]).toEqual([1920, 480, 0]);
  });
});
