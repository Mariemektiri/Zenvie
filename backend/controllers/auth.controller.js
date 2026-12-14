import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import User from "../models/user.model.js";
import createError from "../utils/createError.js";
import { JWT_KEY, IS_PROD } from "../config.js";

const SESSION_MS = 7 * 24 * 60 * 60 * 1000;

const cookieOptions = {
  httpOnly: true,
  sameSite: "lax",
  secure: IS_PROD,
};

const toPublicUser = (user) => {
  // eslint-disable-next-line no-unused-vars
  const { password, ...info } = user.toObject();
  return info;
};

// Signs a session token and sends it as an httpOnly cookie.
const sendSession = (res, user, status = 200) => {
  const token = jwt.sign(
    {
      id: user._id.toString(),
      isSeller: user.isSeller,
      isCertifiedTherapist: user.isCertifiedTherapist,
    },
    JWT_KEY,
    { expiresIn: "7d" }
  );
  res.cookie("accessToken", token, { ...cookieOptions, maxAge: SESSION_MS });
  res.status(status).json(toPublicUser(user));
};

export const register = async (req, res, next) => {
  try {
    // Only these fields can be set by the user. Fields such as
    // isCertifiedTherapist are never taken from the request.
    const {
      username, email, password, img, country, phone, desc,
      isSeller, certificationDetails, certificationFile,
    } = req.body;

    if (!username?.trim() || !email?.trim() || !country?.trim()) {
      return next(createError(400, "Username, email and country are required."));
    }
    if (!password || password.length < 6) {
      return next(createError(400, "Password must be at least 6 characters."));
    }
    if (isSeller && (!certificationDetails?.trim() || !certificationFile)) {
      return next(createError(400, "Practitioners must add certification details and a certificate file."));
    }

    const user = new User({
      username: username.trim(),
      email: email.trim().toLowerCase(),
      password: await bcrypt.hash(password, 10),
      img,
      country: country.trim(),
      phone,
      desc,
      isSeller: Boolean(isSeller),
      certificationDetails,
      certificationFile,
    });

    await user.save();
    res.status(201).json({ message: "Account created. You can now sign in." });
  } catch (err) {
    next(err);
  }
};

export const login = async (req, res, next) => {
  try {
    const { username, password } = req.body;
    const user = await User.findOne({ username: username?.trim() });

    // Same message for both cases, so the API does not reveal which usernames exist.
    if (!user || !(await bcrypt.compare(password || "", user.password))) {
      return next(createError(400, "Wrong username or password."));
    }

    sendSession(res, user);
  } catch (err) {
    next(err);
  }
};

export const logout = (req, res) => {
  res.clearCookie("accessToken", cookieOptions).status(200).json({ message: "Logged out" });
};

export const me = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return next(createError(404, "User not found!"));
    res.status(200).json(toPublicUser(user));
  } catch (err) {
    next(err);
  }
};

export const becomeSeller = async (req, res, next) => {
  try {
    const user = await User.findById(req.userId);
    if (!user) return next(createError(404, "User not found!"));
    if (!user.isCertifiedTherapist) {
      return next(createError(403, "You must be a certified therapist to become a seller."));
    }
    user.isSeller = true;
    await user.save();
    sendSession(res, user); // refresh the token so it carries isSeller
  } catch (err) {
    next(err);
  }
};

export const approveTherapist = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.userId);
    if (!user) return next(createError(404, "User not found!"));
    if (!user.certificationFile) return next(createError(400, "No certification file uploaded!"));

    user.isCertifiedTherapist = true;
    user.isCertificateVerified = true;
    await user.save();

    res.status(200).json({ message: "Therapist has been approved and certified." });
  } catch (err) {
    next(err);
  }
};
