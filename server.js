import express from 'express';
import cors from 'cors';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 5000;

app.use(cors());
app.use(express.json());

// In-memory data store with disk persistence fallback
const DATA_FILE = path.join(__dirname, 'data', 'grocery_store_db.json');

// Ensure data folder exists
if (!fs.existsSync(path.join(__dirname, 'data'))) {
  fs.mkdirSync(path.join(__dirname, 'data'), { recursive: true });
}

let db = {
  products: [
    {
      id: 'prod-1',
      name: 'Fresh Farm Organic Bananas',
      category: 'fruits-veg',
      price: 48,
      originalPrice: 60,
      unit: '1 Dozen (12 pcs)',
      stock: 45,
      rating: 4.8,
      reviewsCount: 124,
      badge: 'Organic',
      badgeColor: 'bg-emerald-500',
      image: 'https://images.unsplash.com/photo-1571771894821-ce9b6c11b08e?w=500&auto=format&fit=crop&q=80',
      description: 'Naturally ripened, pesticide-free fresh bananas direct from local organic farms.'
    },
    {
      id: 'prod-2',
      name: 'Red Delicious Kashmiri Apples',
      category: 'fruits-veg',
      price: 140,
      originalPrice: 180,
      unit: '1 kg',
      stock: 30,
      rating: 4.9,
      reviewsCount: 89,
      badge: 'Best Seller',
      badgeColor: 'bg-rose-500',
      image: 'https://images.unsplash.com/photo-1560806887-1e4cd0b6cbd6?w=500&auto=format&fit=crop&q=80',
      description: 'Crisp, sweet, handpicked Kashmiri red apples rich in antioxidants.'
    },
    {
      id: 'prod-3',
      name: 'Farm Fresh Pure Milk (Full Cream)',
      category: 'dairy-eggs',
      price: 66,
      originalPrice: 70,
      unit: '1 Liter Pouch',
      stock: 60,
      rating: 4.7,
      reviewsCount: 210,
      badge: 'Daily Fresh',
      badgeColor: 'bg-blue-500',
      image: 'https://images.unsplash.com/photo-1563636619-e9143da7973b?w=500&auto=format&fit=crop&q=80',
      description: 'Pasteurized homogenised full cream milk packed with calcium.'
    }
  ],
  orders: [
    {
      id: 'ORD-89241',
      customerName: 'Rahul Sharma',
      phone: '+91 98765 43210',
      address: 'Flat 402, Green Valley Apartments, Jammu City - 180001',
      items: [
        { id: 'prod-1', name: 'Fresh Farm Organic Bananas', price: 48, quantity: 2, unit: '1 Dozen' }
      ],
      subtotal: 96,
      deliveryFee: 0,
      total: 96,
      status: 'Out for Delivery',
      paymentMethod: 'UPI Instant QR Payment',
      paymentStatus: 'Paid',
      deliverySlot: 'Today, 2:00 PM - 4:00 PM',
      createdAt: new Date().toISOString()
    }
  ]
};

// Load DB from disk if exists
if (fs.existsSync(DATA_FILE)) {
  try {
    const raw = fs.readFileSync(DATA_FILE, 'utf-8');
    db = JSON.parse(raw);
  } catch (err) {
    console.log('Error reading DB, using defaults');
  }
}

const saveDb = () => {
  try {
    fs.writeFileSync(DATA_FILE, JSON.stringify(db, null, 2));
  } catch (err) {
    console.error('Error saving DB:', err);
  }
};

// REST API Endpoints
app.get('/api/products', (req, res) => {
  res.json({ success: true, products: db.products });
});

app.post('/api/products', (req, res) => {
  const newProduct = {
    id: `prod-${Date.now()}`,
    ...req.body,
    rating: 5.0,
    reviewsCount: 1
  };
  db.products.unshift(newProduct);
  saveDb();
  res.status(201).json({ success: true, product: newProduct });
});

app.put('/api/products/:id', (req, res) => {
  const { id } = req.params;
  const index = db.products.findIndex(p => p.id === id);
  if (index !== -1) {
    db.products[index] = { ...db.products[index], ...req.body };
    saveDb();
    return res.json({ success: true, product: db.products[index] });
  }
  res.status(404).json({ success: false, error: 'Product not found' });
});

app.get('/api/orders', (req, res) => {
  res.json({ success: true, orders: db.orders });
});

app.post('/api/orders', (req, res) => {
  const newOrder = {
    id: `ORD-${Math.floor(10000 + Math.random() * 90000)}`,
    ...req.body,
    createdAt: new Date().toISOString()
  };
  db.orders.unshift(newOrder);
  saveDb();
  res.status(201).json({ success: true, order: newOrder });
});

app.put('/api/orders/:id', (req, res) => {
  const { id } = req.params;
  const index = db.orders.findIndex(o => o.id === id);
  if (index !== -1) {
    db.orders[index] = { ...db.orders[index], ...req.body };
    saveDb();
    return res.json({ success: true, order: db.orders[index] });
  }
  res.status(404).json({ success: false, error: 'Order not found' });
});

// Serve frontend build in production
if (process.env.NODE_ENV === 'production') {
  app.use(express.static(path.join(__dirname, 'dist')));
  app.get('*', (req, res) => {
    res.sendFile(path.join(__dirname, 'dist', 'index.html'));
  });
}

app.listen(PORT, () => {
  console.log(`🚀 FreshCart Grocery Store API running on http://localhost:${PORT}`);
});
