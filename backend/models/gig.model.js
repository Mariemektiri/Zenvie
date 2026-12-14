import mongoose from "mongoose";
const { Schema } = mongoose;

const GigSchema = new Schema(
  {
    userId: {
      type: String,
      required: true,
    },
    title: {
      type: String,
      required: [true, "Title is required"],
      trim: true,
    },
    desc: {
      type: String,
      required: [true, "Description is required"],
    },
    totalStars: {
      type: Number,
      default: 0,
    },
    starNumber: {
      type: Number,
      default: 0,
    },
    cat: {
      type: String,
      required: [true, "Category is required"],
    },
    price: {
      type: Number,
      required: [true, "Price is required"],
      min: [1, "Price must be at least 1"],
    },
    cover: {
      type: String,
      required: [true, "A cover image is required"],
    },
    images: {
      type: [String],
      default: [],
    },
    shortTitle: {
      type: String,
      required: [true, "Service title is required"],
      trim: true,
    },
    shortDesc: {
      type: String,
      required: [true, "Short description is required"],
    },
    deliveryTime: {
      type: Number,
      required: [true, "Delivery time is required"],
      min: [1, "Delivery time must be at least 1 day"],
    },
    revisionNumber: {
      type: Number,
      required: [true, "Number of revisions is required"],
      min: [0, "Revisions cannot be negative"],
    },
    features: {
      type: [String],
      default: [],
    },
    sales: {
      type: Number,
      default: 0,
    },
  },
  {
    timestamps: true,
  }
);

export default mongoose.model("Gig", GigSchema);
