const express = require('express');
const router = express.Router();
const auth = require('../middleware/auth');
const { createOrder, verifyPayment } = require('../services/razorpayService');

// POST /api/payments/create-order
router.post('/create-order', auth, async (req, res) => {
  try {
    const { amount, currency = 'INR' } = req.body;
    const order = await createOrder(amount, currency);
    res.json(order);
  } catch (error) {
    console.error('Payment Order Error:', error);
    res.status(500).json({ message: 'Failed to create payment order' });
  }
});

// POST /api/payments/verify
router.post('/verify', auth, async (req, res) => {
  try {
    const { orderId, paymentId, signature } = req.body;
    const isValid = await verifyPayment(orderId, paymentId, signature);
    
    if (isValid) {
      // Here you would typically update your database to mark the payment as successful
      res.json({ success: true, message: 'Payment verified successfully' });
    } else {
      res.status(400).json({ success: false, message: 'Payment verification failed' });
    }
  } catch (error) {
    console.error('Payment Verification Error:', error);
    res.status(500).json({ message: 'Payment verification failed' });
  }
});

module.exports = router;