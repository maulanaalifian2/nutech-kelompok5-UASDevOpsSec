const initialProducts = [
  {
    id: 1,
    name: 'NuTech Mechanical Keyboard',
    category: 'Peripherals',
    price: 750000,
    stock: 25,
    description: 'Compact 75% mechanical keyboard with hot-swappable switches.',
  },
  {
    id: 2,
    name: 'NuTech Wireless Mouse Pro',
    category: 'Peripherals',
    price: 450000,
    stock: 40,
    description: 'Ergonomic wireless mouse with 16000 DPI optical sensor.',
  },
  {
    id: 3,
    name: 'NuTech USB-C Hub 8-in-1',
    category: 'Accessories',
    price: 320000,
    stock: 15,
    description: 'Multi-port USB-C adapter with HDMI 4K and 100W PD.',
  },
  {
    id: 4,
    name: 'NuTech 27" 4K Monitor',
    category: 'Displays',
    price: 4200000,
    stock: 8,
    description: 'IPS 4K UHD monitor with USB-C connectivity.',
  },
];

let products = initialProducts.map((p) => ({ ...p }));
let orders = [];
let nextOrderId = 1;

function resetStore() {
  products = initialProducts.map((p) => ({ ...p }));
  orders = [];
  nextOrderId = 1;
}

function getAllProducts(category) {
  if (!category) {
    return products;
  }
  return products.filter(
    (p) => p.category.toLowerCase() === String(category).toLowerCase()
  );
}

function getProductById(id) {
  const numId = Number(id);
  return products.find((p) => p.id === numId) || null;
}

function validateOrder({ quantity, customerName }) {
  const qty = quantity;
  if (!Number.isInteger(qty) || qty <= 0 || qty > 100) {
    return { error: 'Quantity must be an integer between 1 and 100', status: 400 };
  }
  if (typeof customerName !== 'string' || customerName.trim().length === 0) {
    return { error: 'Customer name is required', status: 400 };
  }
  if (customerName.trim().length > 50) {
    return { error: 'Customer name is too long', status: 400 };
  }
  return null;
}

function createOrder({ productId, quantity, customerName }) {
  const invalid = validateOrder({ quantity, customerName });
  if (invalid) {
    return invalid;
  }
  const qty = quantity;

  const product = getProductById(productId);
  if (!product) {
    return { error: 'Product not found', status: 404 };
  }
  if (product.stock < qty) {
    return { error: 'Insufficient product stock', status: 409 };
  }

  product.stock -= qty;
  const order = {
    id: nextOrderId++,
    productId: product.id,
    productName: product.name,
    quantity: qty,
    totalPrice: product.price * qty,
    customerName: customerName.trim(),
    createdAt: new Date().toISOString(),
  };
  orders.push(order);
  return { order, status: 201 };
}

function getAllOrders() {
  return orders;
}

module.exports = {
  initialProducts,
  validateOrder,
  resetStore,
  getAllProducts,
  getProductById,
  createOrder,
  getAllOrders,
};