import Review from "../models/review.model.js";
import Gig from "../models/gig.model.js";
import createError from "../utils/createError.js";

export const createReview = async (req, res, next) => {
  try {
    if (req.isSeller) return next(createError(403, "Practitioners can't write reviews."));

    const star = Number(req.body.star);
    const desc = req.body.desc?.trim();
    if (!Number.isInteger(star) || star < 1 || star > 5) {
      return next(createError(400, "Rating must be between 1 and 5."));
    }
    if (!desc) return next(createError(400, "Please write a few words about your experience."));

    const gig = await Gig.findById(req.body.gigId);
    if (!gig) return next(createError(404, "Service not found!"));
    if (gig.userId === req.userId) return next(createError(403, "You can't review your own service."));

    const existing = await Review.findOne({ gigId: req.body.gigId, userId: req.userId });
    if (existing) return next(createError(409, "You have already reviewed this service."));

    const review = await new Review({ userId: req.userId, gigId: req.body.gigId, desc, star }).save();
    await Gig.findByIdAndUpdate(req.body.gigId, { $inc: { totalStars: star, starNumber: 1 } });

    res.status(201).json(review);
  } catch (err) {
    next(err);
  }
};

export const getReviews = async (req, res, next) => {
  try {
    const reviews = await Review.find({ gigId: req.params.gigId }).sort({ createdAt: -1 });
    res.status(200).json(reviews);
  } catch (err) {
    next(err);
  }
};

export const deleteReview = async (req, res, next) => {
  try {
    const review = await Review.findById(req.params.id);
    if (!review) return next(createError(404, "Review not found!"));
    if (review.userId !== req.userId) return next(createError(403, "You can delete only your own reviews."));

    await review.deleteOne();
    await Gig.findByIdAndUpdate(review.gigId, { $inc: { totalStars: -review.star, starNumber: -1 } });

    res.status(200).json({ message: "Review deleted." });
  } catch (err) {
    next(err);
  }
};
