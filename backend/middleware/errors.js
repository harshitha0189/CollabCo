export function notFound(req, res) {
  res.status(404).json({ message: `Route not found: ${req.method} ${req.originalUrl}` });
}

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  const status = error.status || (["ValidationError", "CastError"].includes(error.name) ? 400 : 500);
  if (error.code === 11000 || /UNIQUE constraint failed/.test(error.message || "")) {
    return res.status(409).json({ message: "This record already exists." });
  }
  if (status >= 500) console.error(error);
  res.status(status).json({ message: status >= 500 ? "Something went wrong." : error.message || "Something went wrong." });
}
