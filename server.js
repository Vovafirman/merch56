const express = require('express');
const axios = require('axios');
const cors = require('cors');
require('dotenv').config();

const app = express();
app.use(express.json());
app.use(cors({ origin: true }));

// YooKassa creds (env in prod)
const SHOP_ID = process.env.YK_SHOP_ID || '1151357';
const API_KEY = process.env.YK_API_KEY || 'test_wyrGRMEGk8eju3noRGAH4zPz5ZxabW4TqnK4k81vlIc';

// Helper to call YooKassa API
async function ykCreatePayment(amountRub, description, returnUrl, orderNumber, customer) {
  const payload = {
    amount: { value: amountRub.toFixed(2), currency: 'RUB' },
    capture: true,
    confirmation: { type: 'redirect', return_url: returnUrl },
    description: description || 'Оплата заказа',
    metadata: { orderNumber: orderNumber || '' }
  };

  if (customer && (customer.email || customer.phone)) {
    payload.receipt = {
      customer: {
        email: customer.email || undefined,
        phone: customer.phone || undefined
      },
      items: [{
        description: description || 'Товары',
        amount: { value: amountRub.toFixed(2), currency: 'RUB' },
        quantity: '1.00',
        vat_code: 1
      }]
    };
  }

  const resp = await axios.post('https://api.yookassa.ru/v3/payments', payload, {
    auth: { username: SHOP_ID, password: API_KEY },
    headers: {
      'Idempotence-Key': orderNumber ? `order-${orderNumber}` : `${Date.now()}-${Math.random().toString(16).slice(2)}`,
      'Content-Type': 'application/json',
    },
    timeout: 15000,
  });
  return resp.data;
}

async function ykGetPayment(paymentId) {
  const resp = await axios.get(`https://api.yookassa.ru/v3/payments/${paymentId}`, {
    auth: { username: SHOP_ID, password: API_KEY },
    timeout: 15000,
  });
  return resp.data;
}

app.post('/api/create-payment', async (req, res) => {
  try {
    const { amount, description, returnUrl, orderNumber, customer } = req.body || {};
    const total = Number(amount);
    if (!Number.isFinite(total) || total <= 0) {
      return res.status(400).json({ error: 'Invalid amount' });
    }
    if (!returnUrl) {
      return res.status(400).json({ error: 'returnUrl is required' });
    }
    const payment = await ykCreatePayment(total, description, returnUrl, orderNumber, customer);
    return res.json({ id: payment.id, status: payment.status, confirmationUrl: payment.confirmation?.confirmation_url || null });
  } catch (e) {
    return res.status(500).json({ error: e?.response?.data || e.message || 'Payment error' });
  }
});

app.get('/api/payment-status/:id', async (req, res) => {
  try {
    const payment = await ykGetPayment(req.params.id);
    return res.json({ id: payment.id, status: payment.status, paid: !!payment.paid });
  } catch (e) {
    return res.status(500).json({ error: e?.response?.data || e.message || 'Status error' });
  }
});

// Optional helpers
app.get('/api/health', (req, res) => res.json({ ok: true }));

// Webhook stub (configure URL in YooKassa cabinet)
app.post('/api/yookassa/webhook', express.json({ type: '*/*' }), (req, res) => {
  try {
    console.log('Webhook:', JSON.stringify(req.body));
  } catch(_) {}
  res.sendStatus(200);
});

const PORT = process.env.PORT || 3001;
app.listen(PORT, () => console.log(`YooKassa API server running on http://localhost:${PORT}`));


