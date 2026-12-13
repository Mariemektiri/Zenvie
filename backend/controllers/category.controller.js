import Category from "../models/category.model.js";

export const getCategories = async (req, res) => {
    try {
      const categories = await Category.find();
      res.json(categories);
    } catch (err) {
      res.status(500).json({ message: err.message });
    }
  }
  export const insertCategory = async (req, res) => {
    const { name, slug, cover, description } = req.body;
  
    try {
      const newCategory = new Category({
        name,
        slug,
        cover,
        description
      });
  
      const savedCategory = await newCategory.save();
      res.status(201).json(savedCategory);
    } catch (error) {
      res.status(400).json({ message: error.message });
    }
  };