import { filterOptions, NO_FILTERS, queryProducts, type ProductQuery } from '@/data/product-query';
import { parseProduct } from '@/data/product';
import { makeProduct, rawProduct } from '@/test/products';

const query = (over: Partial<ProductQuery> = {}): ProductQuery => ({
  search: '',
  filters: NO_FILTERS,
  sort: 'recommended',
  ...over,
});
const ids = (list: { id: string }[]) => list.map((p) => p.id);

const nvme = parseProduct(rawProduct({ id: 'nvme' }))!;
const sata = parseProduct(
  rawProduct(
    { id: 'sata', title: 'SSD Adata SU650, 480GB, 2.5", SATA III', sku: 'ASU650', price: 700 },
    { Capacidad: '480GB', Interface: 'SATA III', 'Factor de Forma': '2.5"' },
  ),
)!;

describe('queryProducts', () => {
  it.each(['kingston 1 tb', '1TB KINGSTON', 'pci express 4', 'pcie nv3', 'SNV3S'])('finds "%s"', (search) => {
    expect(ids(queryProducts([nvme, sata], query({ search })))).toEqual(['nvme']);
  });

  it('does not match the PCIe generation with other numbers', () => {
    expect(queryProducts([nvme, sata], query({ search: 'pcie 5' }))).toEqual([]);
  });

  it('combines groups with AND and options of a group with OR', () => {
    const both = { ...NO_FILTERS, capacity: ['500', '1000'] };
    expect(queryProducts([nvme, sata], query({ filters: both }))).toHaveLength(2);
    expect(ids(queryProducts([nvme, sata], query({ filters: { ...both, formFactor: ['2.5"'] } })))).toEqual(['sata']);
  });

  it('puts sold out products last with any sort', () => {
    const soldOut = makeProduct({ id: 'gone', price: 1, stock: 0 });
    expect(ids(queryProducts([soldOut, nvme, sata], query({ sort: 'priceAsc' })))).toEqual(['sata', 'nvme', 'gone']);
  });

  it('recommends many good reviews over a single perfect one', () => {
    const one = makeProduct({ id: 'one', rating: 5, reviews: 1 });
    const many = makeProduct({ id: 'many', rating: 4.8, reviews: 100 });
    expect(ids(queryProducts([one, many], query()))).toEqual(['many', 'one']);
  });

  it('does not reorder the original list', () => {
    const list = [nvme, sata];
    queryProducts(list, query({ sort: 'priceAsc' }));
    expect(ids(list)).toEqual(['nvme', 'sata']);
  });
});

describe('filterOptions', () => {
  it('counts what each option would show, ignoring its own group', () => {
    const q = query({ filters: { ...NO_FILTERS, capacity: ['1000'] } });
    expect(filterOptions([nvme, sata], q, 'capacity')).toEqual([
      { value: '500', count: 1 },
      { value: '1000', count: 1 },
    ]);
    expect(filterOptions([nvme, sata], q, 'formFactor')).toEqual([
      { value: 'M.2', count: 1 },
      { value: '2.5"', count: 0 },
    ]);
  });
});
