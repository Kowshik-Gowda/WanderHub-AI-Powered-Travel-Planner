import React, { useState } from 'react';
import api from '../utils/api';
import { toast } from 'react-toastify';

export default function PaymentForm({ amount, onSuccess, onFailure }) {
  const [loading, setLoading] = useState(false);

  const initializeRazorpay = () => {
    return new Promise((resolve) => {
      const script = document.createElement('script');
      script.src = 'https://checkout.razorpay.com/v1/checkout.js';
      script.onload = () => resolve(true);
      script.onerror = () => resolve(false);
      document.body.appendChild(script);
    });
  };

  const makePayment = async () => {
    setLoading(true);
    try {
      const res = await initializeRazorpay();
      if (!res) {
        toast.error('Razorpay SDK failed to load');
        return;
      }

      // Create order on your backend
      const { data } = await api.post('/api/payments/create-order', {
        amount,
        currency: 'INR'
      });

      const options = {
        key: process.env.REACT_APP_RAZORPAY_KEY_ID,
        amount: data.amount,
        currency: data.currency,
        name: 'Travel Portal',
        description: 'Travel Booking Payment',
        order_id: data.id,
        handler: async (response) => {
          try {
            // Verify payment on your backend
            const { data } = await api.post('/api/payments/verify', {
              orderId: response.razorpay_order_id,
              paymentId: response.razorpay_payment_id,
              signature: response.razorpay_signature
            });

            if (data.success) {
              toast.success('Payment successful!');
              onSuccess && onSuccess(response);
            } else {
              toast.error('Payment verification failed');
              onFailure && onFailure();
            }
          } catch (error) {
            console.error('Payment verification failed:', error);
            toast.error('Payment verification failed');
            onFailure && onFailure();
          }
        },
        prefill: {
          name: 'User Name', // You can pass user details from props
          email: 'user@example.com'
        },
        theme: {
          color: '#3399cc'
        }
      };

      const paymentObject = new window.Razorpay(options);
      paymentObject.open();
    } catch (error) {
      console.error('Payment initiation failed:', error);
      toast.error('Failed to initiate payment');
      onFailure && onFailure();
    } finally {
      setLoading(false);
    }
  };

  return (
    <button
      className="btn btn-primary"
      onClick={makePayment}
      disabled={loading}
    >
      {loading ? 'Processing...' : `Pay ₹${amount}`}
    </button>
  );
}