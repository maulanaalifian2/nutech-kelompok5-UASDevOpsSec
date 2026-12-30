const path = require('path');
const express = require('express');
const logger = require('./logger');
const {
  register,
  httpRequestsTotal,
  httpRequestDurationSeconds,
  activeConnections,
} = require('./metrics');
const store = require('./store');

const app = express();
app.disable('x-powered-by');
app.use((req, res, next) => {
  res.set({
    'X-Content-Type-Options': 'nosniff',
    'X-Frame-Options': 'DENY',
    'Referrer-Policy': 'no-referrer',
  });
  next();
});
app.use(express.json());

// Request instrumentation and structured logging middleware
app.use((req, res, next) => {
  const start = process.hrtime.bigint();
  activeConnections.inc();

  res.on('finish', () => {
    activeConnections.dec();
    const durationNs = Number(process.hrtime.bigint() - start);
    const durationSec = durationNs / 1e9;
    const route = req.route ? req.route.path : req.path;
    const statusCode = String(res.statusCode);

    httpRequestsTotal.inc({
      method: req.method,
      route,
      status_code: statusCode,
    });
    httpRequestDurationSeconds.observe(
      {
        method: req.method,
        route,
        status_code: statusCode,
      },
      durationSec
    );

    const logMeta = {
      method: req.method,
      url: req.originalUrl,
      status: res.statusCode,
      responseTimeMs: Number((durationSec * 1000).toFixed(2)),
    };

    if (res.statusCode >= 500) {
      logger.error('HTTP request failed with server error', logMeta);
    } else if (res.statusCode >= 400) {
      logger.warn('HTTP request returned client error', logMeta);
    } else {
      logger.info('HTTP request completed', logMeta);
    }
  });

  next();
});

app.use(express.static(path.join(__dirname, '..', 'public')));

app.get('/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    service: 'nutech-ecommerce',
    environment: process.env.DEPLOY_ENV || 'development',
    version: process.env.APP_VERSION || '1.0.0',
    uptime: Math.floor(process.uptime()),
  });
});

app.get('/metrics', async (req, res) => {
  res.set('Content-Type', register.contentType);
  res.status(200).send(await register.metrics());
});

app.get('/api/products', (req, res) => {
  const products = store.getAllProducts(req.query.category);
  res.status(200).json({ data: products });
});

app.get('/api/products/:id', (req, res) => {
  const product = store.getProductById(req.params.id);
  if (!product) {
    return res.status(404).json({ error: 'Product not found' });
  }
  return res.status(200).json({ data: product });
});

app.get('/api/orders', (req, res) => {
  res.status(200).json({ data: store.getAllOrders() });
});

app.post('/api/orders', (req, res) => {
  const result = store.createOrder(req.body || {});
  if (result.error) {
    return res.status(result.status).json({ error: result.error });
  }
  return res.status(201).json({ data: result.order });
});

// Endpoint for simulating 500 error during monitoring/alerting demos
app.get('/api/simulate-error', (req, res) => {
  logger.error('Simulated internal server error triggered', {
    url: req.originalUrl,
  });
  res.status(500).json({ error: 'Simulated internal server error' });
});

app.use((req, res) => {
  res.status(404).json({ error: 'Endpoint not found' });
});

module.exports = app;
