import jwt from "jsonwebtoken";
import createError from "../utils/createError.js";

export const ensureCertifiedTherapist = (req, res, next) => {
  const token = req.cookies.accessToken;
  if (!token) return next(createError(401, "Not authenticated!"));

  jwt.verify(token, process.env.JWT_KEY, (err, decoded) => {
    if (err) return next(createError(403, "Token is not valid!"));

    req.userId = decoded.id;
    req.isSeller = decoded.isSeller;
    req.isCertifiedTherapist = decoded.isCertifiedTherapist;

    if (!req.isCertifiedTherapist) {
      return next(createError(403, "You must be a certified therapist to access this feature!"));
    }

    next();
  });
};
