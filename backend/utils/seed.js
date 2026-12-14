import Category from "../models/category.model.js";

// Default categories, created the first time the API starts on an empty
// database. The cover paths point at images in frontend/public/img.
export const DEFAULT_CATEGORIES = [
  {
    name: "Yoga & Movement",
    slug: "yoga",
    cover: "/img/photos/sea.jpg",
    description: "Classes and private sessions to move, stretch and breathe.",
  },
  {
    name: "Meditation",
    slug: "meditation",
    cover: "/img/photos/stones.jpg",
    description: "Guided meditation and mindfulness practice.",
  },
  {
    name: "Nutrition",
    slug: "nutrition",
    cover: "/img/photos/aloe.jpg",
    description: "Meal plans and coaching for a balanced diet.",
  },
  {
    name: "Emotional Well-being",
    slug: "emotional-wellbeing",
    cover: "/img/photos/ferns.jpg",
    description: "Support for stress, anxiety and life changes.",
  },
  {
    name: "Better Sleep",
    slug: "sleep",
    cover: "/img/photos/sea.jpg",
    description: "Routines and coaching for deeper, more restful sleep.",
  },
  {
    name: "Therapeutic Massage",
    slug: "massage",
    cover: "/img/photos/stones.jpg",
    description: "Massage and bodywork to release tension.",
  },
];

export const seedCategories = async () => {
  try {
    if ((await Category.countDocuments()) > 0) return;
    await Category.insertMany(DEFAULT_CATEGORIES);
    console.log(`Seeded ${DEFAULT_CATEGORIES.length} default categories`);
  } catch (err) {
    console.error("Could not seed categories:", err.message);
  }
};
