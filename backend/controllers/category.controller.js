import Category from "../models/category.model.js";

export const getCategories = async (req, res, next) => {
  try {
    res.status(200).json(await Category.find().sort({ createdAt: 1 }));
  } catch (err) {
    next(err);
  }
};

export const insertCategory = async (req, res, next) => {
  try {
    const { name, slug, cover, description } = req.body;
    const category = await new Category({ name, slug, cover, description }).save();
    res.status(201).json(category);
  } catch (err) {
    next(err);
  }
};
