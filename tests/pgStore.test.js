const mockQuery = jest.fn();
jest.mock('pg', () => ({ Pool: jest.fn(() => ({ query: mockQuery })) }));

const pgStore = require('../src/pgStore');

const product = { id: 1, name: 'Keyboard', price: 750000, stock: 5 };
const input = { productId: 1, quantity: 2, customerName: 'Budi' };

describe('PostgreSQL store', () => {
  beforeEach(() => {
    mockQuery.mockReset();
    mockQuery.mockResolvedValue({ rows: [] });
  });

  test('init creates tables and seeds products', async () => {
    await pgStore.init();
    expect(mockQuery).toHaveBeenCalledTimes(6);
  });

  test('reads products and orders', async () => {
    mockQuery.mockResolvedValue({ rows: [product] });
    expect(await pgStore.getAllProducts()).toEqual([product]);
    expect(await pgStore.getAllProducts('Peripherals')).toEqual([product]);
    expect(await pgStore.getProductById('1')).toEqual(product);
    expect(await pgStore.getAllOrders()).toEqual([product]);
    expect(await pgStore.getProductById('abc')).toBeNull();
  });

  test('createOrder handles every result', async () => {
    expect((await pgStore.createOrder({ ...input, quantity: 0 })).status).toBe(400);
    expect((await pgStore.createOrder(input)).status).toBe(404);

    mockQuery.mockResolvedValueOnce({ rows: [product] });
    expect((await pgStore.createOrder(input)).status).toBe(409);

    mockQuery
      .mockResolvedValueOnce({ rows: [product] })
      .mockResolvedValueOnce({ rows: [{ id: 1 }] });
    expect((await pgStore.createOrder(input)).status).toBe(201);
  });
});
