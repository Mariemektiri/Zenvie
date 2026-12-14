import Stripe from "stripe";
import Order from "../models/order.model.js";
import Gig from "../models/gig.model.js";
import createError from "../utils/createError.js";
import { STRIPE_KEY } from "../config.js";

const stripe = STRIPE_KEY ? new Stripe(STRIPE_KEY) : null;

const paymentsDisabled = () =>
  createError(503, "Payments are not set up yet. Add your Stripe secret key as STRIPE in backend/.env.");

export const intent = async (req, res, next) => {
  try {
    if (!stripe) return next(paymentsDisabled());

    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(createError(404, "Service not found!"));
    if (gig.userId === req.userId) return next(createError(400, "You can't buy your own service."));

    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(gig.price * 100),
      currency: "usd",
      automatic_payment_methods: { enabled: true },
    });

    await new Order({
      gigId: gig._id,
      img: gig.cover,
      title: gig.title,
      buyerId: req.userId,
      sellerId: gig.userId,
      price: gig.price,
      payment_intent: paymentIntent.id,
    }).save();

    res.status(200).json({ clientSecret: paymentIntent.client_secret });
  } catch (err) {
    next(err);
  }
};

export const getOrders = async (req, res, next) => {
  try {
    const orders = await Order.find({
      $or: [{ sellerId: req.userId }, { buyerId: req.userId }],
      isCompleted: true,
    }).sort({ createdAt: -1 });

    res.status(200).json(orders);
  } catch (err) {
    next(err);
  }
};

export const confirm = async (req, res, next) => {
  try {
    if (!stripe) return next(paymentsDisabled());

    const { payment_intent } = req.body;
    const order = await Order.findOne({ payment_intent, buyerId: req.userId });
    if (!order) return next(createError(404, "Order not found!"));
    if (order.isCompleted) return res.status(200).json({ message: "Order already confirmed." });

    // Ask Stripe whether the payment really went through before confirming.
    const paymentIntent = await stripe.paymentIntents.retrieve(payment_intent);
    if (paymentIntent.status !== "succeeded") {
      return next(createError(400, "Payment has not succeeded yet."));
    }

    order.isCompleted = true;
    await order.save();
    await Gig.findByIdAndUpdate(order.gigId, { $inc: { sales: 1 } });

    res.status(200).json({ message: "Order has been confirmed." });
  } catch (err) {
    next(err);
  }
};
