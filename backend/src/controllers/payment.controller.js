import Stripe from 'stripe';
import Payment from '../models/Payment.js';
import Connection from '../models/Connection.js';

const stripe = new Stripe(process.env.STRIPE_SECRET_KEY || 'sk_test_12345');

// @desc    Create Stripe payment intent
// @route   POST /api/payment/create-intent
// @access  Private (Student)
export const createPaymentIntent = async (req, res) => {
  try {
    const { teacherId, amount } = req.body;

    // Validate connection exists
    const connection = await Connection.findOne({
      studentId: req.user.id,
      teacherId,
    });

    if (!connection) {
      return res.status(400).json({ success: false, message: 'Must be connected to teacher first' });
    }

    // Create a PaymentIntent with the order amount and currency
    const paymentIntent = await stripe.paymentIntents.create({
      amount: amount * 100, // Stripe expects amount in cents
      currency: 'usd',
      metadata: {
        studentId: req.user.id.toString(),
        teacherId: teacherId.toString(),
      },
    });

    res.status(200).json({
      clientSecret: paymentIntent.client_secret,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server Error', error: error.message });
  }
};

// @desc    Stripe Webhook (handles payment success)
// @route   POST /api/payment/webhook
// @access  Public
export const stripeWebhook = async (req, res) => {
  // Stripe requires the raw body to construct the event
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET || 'whsec_12345';

  let event;

  try {
    event = stripe.webhooks.constructEvent(req.rawBody, sig, endpointSecret);
  } catch (err) {
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  // Handle the event
  if (event.type === 'payment_intent.succeeded') {
    const paymentIntent = event.data.object;
    
    const { studentId, teacherId } = paymentIntent.metadata;

    // Record payment in DB
    await Payment.create({
      studentId,
      teacherId,
      amount: paymentIntent.amount / 100,
      status: 'succeeded',
      stripePaymentIntentId: paymentIntent.id
    });

    // Update Connection to unlock content
    await Connection.findOneAndUpdate(
      { studentId, teacherId },
      { hasPaid: true }
    );
  }

  // Return a 200 response to acknowledge receipt of the event
  res.send();
};
