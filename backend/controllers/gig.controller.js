import Gig from "../models/gig.model.js";
import Review from "../models/review.model.js";
import createError from "../utils/createError.js";

// Fields a seller may set. userId, ratings and sales are managed by the server.
const EDITABLE_FIELDS = [
  "title", "cat", "cover", "images", "desc", "shortTitle", "shortDesc",
  "deliveryTime", "revisionNumber", "features", "price",
];

const pickEditable = (body) =>
  Object.fromEntries(
    EDITABLE_FIELDS.filter((key) => body[key] !== undefined).map((key) => [key, body[key]])
  );

const SORTS = {
  sales: { sales: -1, createdAt: -1 },
  createdAt: { createdAt: -1 },
  price: { price: 1 },
  rating: { totalStars: -1, starNumber: -1 },
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const toNumber = (value) => {
  if (value === undefined || value === "") return undefined;
  const number = Number(value);
  return Number.isFinite(number) ? number : undefined;
};

export const createGig = async (req, res, next) => {
  if (!req.isSeller) return next(createError(403, "Only practitioners can create a service!"));
  try {
    const gig = await new Gig({ ...pickEditable(req.body), userId: req.userId }).save();
    res.status(201).json(gig);
  } catch (err) {
    next(err);
  }
};

export const deleteGig = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(createError(404, "Service not found!"));
    if (gig.userId !== req.userId) return next(createError(403, "You can delete only your own services!"));

    await gig.deleteOne();
    await Review.deleteMany({ gigId: req.params.id });
    res.status(200).json({ message: "Service deleted." });
  } catch (err) {
    next(err);
  }
};

export const getGig = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(createError(404, "Service not found!"));
    res.status(200).json(gig);
  } catch (err) {
    next(err);
  }
};

export const getGigs = async (req, res, next) => {
  const q = req.query;
  const min = toNumber(q.min);
  const max = toNumber(q.max);
  const search = typeof q.search === "string" ? q.search.trim() : "";

  const filters = {
    ...(q.userId && { userId: String(q.userId) }),
    ...(q.cat && { cat: String(q.cat) }),
    ...((min !== undefined || max !== undefined) && {
      price: {
        ...(min !== undefined && { $gte: min }),
        ...(max !== undefined && { $lte: max }),
      },
    }),
    ...(search && {
      $or: [
        { title: { $regex: escapeRegex(search), $options: "i" } },
        { shortTitle: { $regex: escapeRegex(search), $options: "i" } },
        { desc: { $regex: escapeRegex(search), $options: "i" } },
      ],
    }),
  };

  try {
    const gigs = await Gig.find(filters).sort(SORTS[q.sort] || SORTS.createdAt);
    res.status(200).json(gigs);
  } catch (err) {
    next(err);
  }
};

export const getGigCategories = async (req, res, next) => {
  try {
    res.status(200).json(await Gig.distinct("cat"));
  } catch (err) {
    next(err);
  }
};

export const updateGig = async (req, res, next) => {
  try {
    const gig = await Gig.findById(req.params.id);
    if (!gig) return next(createError(404, "Service not found!"));
    if (gig.userId !== req.userId) return next(createError(403, "You can update only your own services!"));

    gig.set(pickEditable(req.body));
    await gig.save();
    res.status(200).json(gig);
  } catch (err) {
    next(err);
  }
};
