import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import cors from 'cors';
import { v4 as uuidv4 } from 'uuid';
import Stripe from 'stripe';
import db from './db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const app = express();
const PORT = process.env.PORT || 3000;

// Initialize Stripe (use env variable or a placeholder for testing)
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_placeholder', { apiVersion: '2023-10-16' });

app.use(cors());
app.use(express.json());

// ==========================================
// UNIVERSAL COMMERCE PROTOCOL (UCP)
// ==========================================

// Discovery Endpoint
app.get('/.well-known/ucp', (req, res) => {
  res.json({
    "protocol_version": "1.0",
    "merchant": { "id": "ecoxmart", "name": "EcoXMart" },
    "endpoints": {
      "session": "/api/ucp/session",
      "update": "/api/ucp/update",
      "complete": "/api/ucp/complete",
      "orders": "/api/ucp/orders",
      "auth": "/api/ucp/auth",
      "discount": "/api/ucp/discount"
    },
    "capabilities": ["guest_checkout", "account_linking", "discounts", "order_management", "fulfillment_options"]
  });
});

// UCP Session Endpoint
app.post('/api/ucp/session', (req, res) => {
  res.json({
    "session_id": "sess_" + uuidv4(),
    "status": "active",
    "cart": { "items": [] }
  });
});

// UCP Update (Agent adds items)
app.post('/api/ucp/update', (req, res) => {
  res.json({
    "status": "success",
    "cart": {
      "items": req.body.items || [],
      "total": { "amount": 29.99, "currency": "USD" }
    }
  });
});

// UCP Complete (Agent finalizes order)
app.post('/api/ucp/complete', (req, res) => {
  const orderId = "ORD-" + Math.floor(Math.random() * 90000) + 10000;
  // Mock saving UCP order to DB
  db.prepare('INSERT INTO orders (id, user_id, total_amount, status) VALUES (?, ?, ?, ?)').run(orderId, null, 29.99, 'paid');
  
  res.json({
    "status": "success",
    "order_id": orderId,
    "message": "Order successfully placed via UCP."
  });
});

// ==========================================
// FRONTEND API ENDPOINTS
// ==========================================

// 1. Identity & Account Linking (Auth)
app.post('/api/auth/login', (req, res) => {
  const { email } = req.body;
  if (!email) return res.status(400).json({ error: 'Email required' });
  
  let user = db.prepare('SELECT * FROM users WHERE email = ?').get(email);
  if (!user) {
    // Auto-register if doesn't exist for simplicity
    const userId = uuidv4();
    db.prepare('INSERT INTO users (id, email, full_name) VALUES (?, ?, ?)').run(userId, email, email.split('@')[0]);
    user = { id: userId, email };
  }
  res.json({ success: true, user });
});

// 2. Discounts & Promos
app.post('/api/discount/apply', (req, res) => {
  const { code } = req.body;
  const coupon = db.prepare('SELECT * FROM coupons WHERE code = ? AND is_active = 1').get(code.toUpperCase());
  if (coupon) {
    res.json({ success: true, discount_percent: coupon.discount_percent });
  } else {
    res.status(404).json({ error: 'Invalid or expired coupon' });
  }
});

// 3. Real Payment Processor (Stripe Checkout)
app.post('/api/checkout/create-session', async (req, res) => {
  try {
    const { items, email, couponCode } = req.body;
    
    // In a real app, calculate price securely from DB!
    const lineItems = items.map(item => ({
      price_data: {
        currency: 'usd',
        product_data: { name: item.name },
        unit_amount: Math.round(item.price * 100), // Stripe expects cents
      },
      quantity: item.quantity,
    }));

    // Check coupon logic...
    let couponStripe = undefined;
    if (couponCode) {
      // (Simplified) if we had stripe coupons synced.
    }

    const session = await stripe.checkout.sessions.create({
      payment_method_types: ['card'],
      line_items: lineItems,
      mode: 'payment',
      customer_email: email,
      success_url: `https://ecoxmart.tech/?success=true&session_id={CHECKOUT_SESSION_ID}`,
      cancel_url: `https://ecoxmart.tech/?canceled=true`,
    });

    res.json({ id: session.id, url: session.url });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// 4. Order Management (Fetch user orders)
app.get('/api/orders/:email', (req, res) => {
  const user = db.prepare('SELECT id FROM users WHERE email = ?').get(req.params.email);
  if (!user) return res.json({ orders: [] });
  
  const orders = db.prepare('SELECT * FROM orders WHERE user_id = ? ORDER BY created_at DESC').all(user.id);
  res.json({ orders });
});

// Serve static files from the React build folder
app.use(express.static(path.join(__dirname, 'dist')));

// Handle React routing, return all requests to React app
app.use((req, res) => {
  res.sendFile(path.join(__dirname, 'dist', 'index.html'));
});

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser.`);
});
