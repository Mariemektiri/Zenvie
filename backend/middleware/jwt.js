import jwt from "jsonwebtoken";
import createError from "../utils/createError.js";
import { JWT_KEY, ADMIN_KEY } from "../config.js";

export const verifyToken = (req, res, next) => {
  const token = req.cookies.accessToken;
  if (!token) return next(createError(401, "You are not authenticated!"));

  jwt.verify(token, JWT_KEY, (err, payload) => {
    if (err) return next(createError(401, "Your session has expired, please log in again."));
    req.userId = payload.id;
    req.isSeller = payload.isSeller;
    req.isCertifiedTherapist = payload.isCertifiedTherapist;
    next();
  });
};

// Admin-only endpoints need the header "x-admin-key: <ADMIN_KEY>".
// When ADMIN_KEY is not set in .env, they are disabled.
export const verifyAdmin = (req, res, next) => {
  if (!ADMIN_KEY) return next(createError(403, "Admin endpoints are disabled (set ADMIN_KEY in backend/.env)."));
  if (req.get("x-admin-key") !== ADMIN_KEY) return next(createError(403, "Admin key is missing or wrong."));
  next();
};
