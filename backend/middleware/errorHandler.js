import multer from "multer";

// Turns every error into a JSON response: { message }.
// eslint-disable-next-line no-unused-vars
const errorHandler = (err, req, res, next) => {
  let status = err.status || 500;
  let message = err.message || "Something went wrong!";

  if (err.name === "ValidationError") {
    status = 400;
    message = Object.values(err.errors)[0]?.message || "Invalid data";
  } else if (err.name === "CastError") {
    status = 400;
    message = `Invalid value for ${err.path}`;
  } else if (err.code === 11000) {
    status = 409;
    const field = Object.keys(err.keyValue || {})[0] || "value";
    message = `This ${field} is already taken`;
  } else if (err instanceof multer.MulterError) {
    status = 400;
    message = err.code === "LIMIT_FILE_SIZE" ? "File is too large (max 10 MB)" : err.message;
  }

  if (status >= 500) console.error(err);

  res.status(status).json({ message });
};

export default errorHandler;
