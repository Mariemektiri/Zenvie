import dotenv from "dotenv";

dotenv.config({ quiet: true });

// Every setting has a local-development default, so the API starts
// without a .env file. Override them in backend/.env for anything real.
export const PORT = Number(process.env.PORT) || 8000;
export const MONGO_URL = process.env.MONGO || "mongodb://127.0.0.1:27017/zenvie";
export const JWT_KEY = process.env.JWT_KEY || "zenvie-local-dev-secret";
export const STRIPE_KEY = process.env.STRIPE || "";
export const ADMIN_KEY = process.env.ADMIN_KEY || "";
export const CLIENT_URL = process.env.CLIENT_URL || "";
export const IS_PROD = process.env.NODE_ENV === "production";

if (!process.env.JWT_KEY) {
  console.warn("[config] JWT_KEY is not set: using a development secret. Set it in backend/.env before deploying.");
}

// Any localhost port is accepted in development, so the frontend still works
// when Vite picks another port because 5173 is busy.
const LOCALHOST = /^https?:\/\/(localhost|127\.0\.0\.1)(:\d+)?$/;

export const isAllowedOrigin = (origin) =>
  !origin || origin === CLIENT_URL || (!IS_PROD && LOCALHOST.test(origin));

export const corsOrigin = (origin, callback) =>
  callback(null, isAllowedOrigin(origin));
