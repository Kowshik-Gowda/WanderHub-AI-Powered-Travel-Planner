const Razorpay = require('razorpay');
const crypto = require('crypto');

function hasRazorpayKeys() {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  return Boolean(RAZORPAY_KEY_ID && RAZORPAY_KEY_SECRET);
}

function shouldUseMock() {
  // Allow forced mock via env var for development/testing
  if (process.env.DEV_MOCK_PAYMENTS && process.env.DEV_MOCK_PAYMENTS.toLowerCase() === 'true') return true;
  // If keys are missing, fall back to mock in dev
  if (!hasRazorpayKeys()) return true;
  return false;
}

function getRazorpayInstance() {
  const { RAZORPAY_KEY_ID, RAZORPAY_KEY_SECRET } = process.env;
  if (!RAZORPAY_KEY_ID || !RAZORPAY_KEY_SECRET) {
    return null; // caller must handle null (use mock)
  }
  return new Razorpay({ key_id: RAZORPAY_KEY_ID, key_secret: RAZORPAY_KEY_SECRET });
}

async function createOrder(amount, currency = 'INR') {
  try {
    if (shouldUseMock()) {
      // Return a deterministic mock order that resembles Razorpay's order object
      const mockOrder = {
        id: 'order_mock_' + Date.now(),
        amount: Math.round(amount * 100),
        currency,
        receipt: 'receipt_' + Date.now(),
        status: 'created',
        created_at: Math.floor(Date.now() / 1000)
      };
      return mockOrder;
    }

    const razorpay = getRazorpayInstance();
    if (!razorpay) throw new Error('Razorpay keys are not configured');

    const order = await razorpay.orders.create({
      amount: Math.round(amount * 100), // amount in paisa
      currency,
      receipt: 'receipt_' + Date.now(),
      payment_capture: 1
    });

    return order;
  } catch (error) {
    console.error('Razorpay Create Order Error:', error.message || error);
    throw new Error('Failed to create payment order: ' + (error.message || 'unknown'));
  }
}

async function verifyPayment(orderId, paymentId, signature) {
  try {
    if (shouldUseMock()) {
      // In mock mode we accept any signature for a mock order id, or verify simple deterministic signature
      if (String(orderId).startsWith('order_mock_')) return true;
      // Optionally, accept a deterministic mock signature: hmac of order|payment with string 'mock_secret'
      const text = orderId + '|' + paymentId;
      const generated = crypto.createHmac('sha256', process.env.RAZORPAY_KEY_SECRET || 'mock_secret').update(text).digest('hex');
      return generated === signature;
    }

    if (!process.env.RAZORPAY_KEY_SECRET) {
      throw new Error('RAZORPAY_KEY_SECRET is not set in environment');
    }
    const text = orderId + '|' + paymentId;
    const generated_signature = crypto
      .createHmac('sha256', process.env.RAZORPAY_KEY_SECRET)
      .update(text)
      .digest('hex');

    return generated_signature === signature;
  } catch (error) {
    console.error('Razorpay Verification Error:', error.message || error);
    throw new Error('Payment verification failed: ' + (error.message || 'unknown'));
  }
}

module.exports = {
  createOrder,
  verifyPayment,
  hasRazorpayKeys,
  shouldUseMock
};