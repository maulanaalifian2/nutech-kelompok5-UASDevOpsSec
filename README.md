# NuTech Digital E-Commerce

Aplikasi web e-commerce sederhana sebagai target proyek akhir **DevOpsSec** (menggunakan **GitHub Actions**, Docker, Ansible, SonarQube, Prometheus/Grafana, dan ELK Stack).

## Fitur & Endpoint

- `GET /` — Halaman toko sederhana (katalog produk & riwayat pesanan).
- `GET /health` — Health check endpoint (mengembalikan HTTP `200 OK` beserta info environment & versi).
- `GET /metrics` — Prometheus metrics endpoint (`http_requests_total`, `http_request_duration_seconds`, `http_active_connections`, serta default Node.js metrics).
- `GET /api/products` — Daftar produk (mendukung query `?category=`).
- `GET /api/products/:id` — Detail produk.
- `GET /api/orders` — Daftar pesanan.
- `POST /api/orders` — Membuat pesanan baru (`{ productId, quantity, customerName }`).
- `GET /api/simulate-error` — Simulasi HTTP `500` untuk pengujian alert Prometheus/Kibana.

## Menjalankan Secara Lokal

```bash
npm install
npm start
```

Server berjalan di `http://localhost:3000` (dapat diubah via environment variable `APP_PORT`).

## Menjalankan Unit Test & Coverage

```bash
npm test
```

Coverage threshold dikonfigurasi minimal **70%** pada `package.json` dan menghasilkan laporan `coverage/lcov.info` untuk SonarQube.

<!-- webhook test: 2027-01-02 18:13:43 -->
