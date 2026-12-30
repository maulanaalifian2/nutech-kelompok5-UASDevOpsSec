const request = require('supertest');
const app = require('../src/app');
const store = require('../src/store');

describe('NuTech Digital E-Commerce API', () => {
  beforeEach(() => {
    store.resetStore();
  });

  test('GET /health returns 200 and service status', async () => {
    const res = await request(app).get('/health');
    expect(res.statusCode).toBe(200);
    expect(res.body.status).toBe('ok');
    expect(res.body.service).toBe('nutech-ecommerce');
  });

  test('GET /metrics returns Prometheus metrics', async () => {
    const res = await request(app).get('/metrics');
    expect(res.statusCode).toBe(200);
    expect(res.text).toContain('http_requests_total');
    expect(res.text).toContain('http_request_duration_seconds');
  });

  test('GET /api/products returns all products and filters by category', async () => {
    const allRes = await request(app).get('/api/products');
    expect(allRes.statusCode).toBe(200);
    expect(allRes.body.data.length).toBeGreaterThanOrEqual(4);

    const filteredRes = await request(app).get('/api/products?category=Peripherals');
    expect(filteredRes.statusCode).toBe(200);
    expect(filteredRes.body.data.every((p) => p.category === 'Peripherals')).toBe(true);
  });

  test('GET /api/products/:id returns product or 404', async () => {
    const found = await request(app).get('/api/products/1');
    expect(found.statusCode).toBe(200);
    expect(found.body.data.id).toBe(1);

    const notFound = await request(app).get('/api/products/999');
    expect(notFound.statusCode).toBe(404);
  });

  test('POST /api/orders creates order and reduces stock', async () => {
    const createRes = await request(app)
      .post('/api/orders')
      .send({ productId: 1, quantity: 2, customerName: 'Budi' });

    expect(createRes.statusCode).toBe(201);
    expect(createRes.body.data.quantity).toBe(2);
    expect(createRes.body.data.customerName).toBe('Budi');

    const ordersRes = await request(app).get('/api/orders');
    expect(ordersRes.statusCode).toBe(200);
    expect(ordersRes.body.data).toHaveLength(1);
  });

  test('POST /api/orders validates input and stock', async () => {
    const badQty = await request(app)
      .post('/api/orders')
      .send({ productId: 1, quantity: 0, customerName: 'Budi' });
    expect(badQty.statusCode).toBe(400);

    const missingName = await request(app)
      .post('/api/orders')
      .send({ productId: 1, quantity: 1, customerName: '  ' });
    expect(missingName.statusCode).toBe(400);

    const missingProduct = await request(app)
      .post('/api/orders')
      .send({ productId: 999, quantity: 1, customerName: 'Budi' });
    expect(missingProduct.statusCode).toBe(404);

    const noStock = await request(app)
      .post('/api/orders')
      .send({ productId: 4, quantity: 10, customerName: 'Budi' });
    expect(noStock.statusCode).toBe(409);
  });

  test('GET /api/simulate-error returns 500 and unknown route returns 404', async () => {
    const errRes = await request(app).get('/api/simulate-error');
    expect(errRes.statusCode).toBe(500);

    const notFound = await request(app).get('/unknown-route');
    expect(notFound.statusCode).toBe(404);
  });

  test('POST /api/orders rejects invalid types and limits', async () => {
    const invalid = [
      { productId: 1, quantity: '2', customerName: 'Budi' },
      { productId: 1, quantity: 101, customerName: 'Budi' },
      { productId: 1, quantity: 1, customerName: 123 },
      { productId: 1, quantity: 1, customerName: 'a'.repeat(51) },
    ];

    for (const body of invalid) {
      const res = await request(app).post('/api/orders').send(body);
      expect(res.statusCode).toBe(400);
    }
  });
    test('responses include security headers', async () => {
    const res = await request(app).get('/health');
    expect(res.headers['x-content-type-options']).toBe('nosniff');
    expect(res.headers['x-frame-options']).toBe('DENY');
    expect(res.headers['referrer-policy']).toBe('no-referrer');
  });
    test('POST /api/orders rejects oversized body', async () => {
    const res = await request(app)
      .post('/api/orders')
      .send({ customerName: 'a'.repeat(20000) });
    expect(res.statusCode).toBe(413);
  });
});