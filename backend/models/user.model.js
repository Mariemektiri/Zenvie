import mongoose from "mongoose";
const { Schema } = mongoose;

const userSchema = new Schema({
  username: {
    type: String,
    required: [true, "Username is required"],
    unique: true,
    trim: true,
  },
  email: {
    type: String,
    required: [true, "Email is required"],
    unique: true,
    trim: true,
    lowercase: true,
  },
  password: {
    type: String,
    required: true,
  },
  img: {
    type: String,
    required: false,
  },
  country: {
    type: String,
    required: [true, "Country is required"],
  },
  phone: {
    type: String,
    required: false,
  },
  desc: {
    type: String,
    required: false,
  },
  isSeller: {
    type: Boolean,
    default: false,
  },
  isCertifiedTherapist: {
    type: Boolean,
    default: false,
  },
  certificationDetails: {
    type: String,
    required: function() { return this.isSeller; },
  },
  certificationFile: {
    type: String, // URL of the uploaded certificate file
    required: function() { return this.isSeller; },
  },
  isCertificateVerified: {
    type: Boolean,
    default: false,
  }
}, {
  timestamps: true,
});

export default mongoose.model("User", userSchema);
