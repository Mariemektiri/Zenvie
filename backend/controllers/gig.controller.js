import Gig from "../models/gig.model.js";

import createError from "../utils/createError.js";


export const createGig = async (req, res, next) => {
    if (!req.isSeller)
      return next(createError(403, "Only sellers can create a gig!"));
  
    const newGig = new Gig({
      userId: req.userId,
      car:req.cat,
      ...req.body,
    });
  
    try {
      const savedGig = await newGig.save();
      res.status(201).json(savedGig);
    } catch (err) {
      next(err);
    }
  };
  export const deleteGig = async (req, res, next) => {
    try {
      const gig = await Gig.findById(req.params.id);
      if (gig.userId !== req.userId)
        return next(createError(403, "You can delete only your gig!"));
  
      await Gig.findByIdAndDelete(req.params.id);
      res.status(200).send("Gig has been deleted!");
    } catch (err) {
      next(err);
    }
  };
  export const getGig = async (req, res, next) => {
    try {
      const gig = await Gig.findById(req.params.id);
      if (!gig) next(createError(404, "Gig not found!"));
      res.status(200).send(gig);
    } catch (err) {
      next(err);
    }
  };
  export const getGigs = async (req, res, next) => {
    const q = req.query;
    const filters = {
      ...(q.userId && { userId: q.userId }),
      ...(q.cat && { cat: q.cat }),
      ...((q.min || q.max) && {
        price: {
          ...(q.min && { $gt: q.min }),
          ...(q.max && { $lt: q.max }),
        },
      }),
      ...(q.search && { title: { $regex: q.search, $options: "i" } }),
    };
    try {
      const gigs = await Gig.find(filters).sort({ [q.sort]: -1 });
      res.status(200).send(gigs);
    } catch (err) {
      next(err);
    }
  };
  export const updateGig = async (req, res, next) => {
    try {
      const gig = await Gig.findById(req.params.id);
      if (!gig) {
        return next(createError(404, "Gig not found!"));
      }
  
      if (gig.userId !== req.userId) {
        return next(createError(403, "You can update only your gig!"));
      }
  
      const updatedGig = await Gig.findByIdAndUpdate(
        req.params.id,
        {
          $set: {
            title: req.body.title,
            cat: req.body.cat,
            cover: req.body.cover,
            images: req.body.images,
            desc: req.body.desc,
            shortTitle: req.body.shortTitle,
            shortDesc: req.body.shortDesc,
            deliveryTime: req.body.deliveryTime,
            revisionNumber: req.body.revisionNumber,
            features: req.body.features,
            price: req.body.price
          }
        },
        { new: true }
      );
  
      res.status(200).json(updatedGig);
    } catch (err) {
      next(err);
    }
  };