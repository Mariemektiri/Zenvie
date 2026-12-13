import mongoose from "mongoose";
const { Schema } = mongoose;

const CategorySchema = new Schema(
  {
    name: {
      type: String,
      required: true,
      unique: true
    },
    slug: {
      type: String,
      required: true,
      unique: true
    },
    cover:{
      
        type: String,
        required: true,
      
    },
    description: {
      type: String,
      required: false
    },
    gigs: [
      {
        type: Schema.Types.ObjectId,
        ref: 'Gig'
      }
    ]
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Category", CategorySchema);