// Runs when no route matched the request
export const notFound = (req, res, next) => {
  res.status(404);
  next(new Error(`Not found: ${req.originalUrl}`));
};

// Central error handler: every error ends up here and returns JSON
export const errorHandler = (err, req, res, next) => {
  const status = res.statusCode && res.statusCode !== 200 ? res.statusCode : 500;
  res.status(status).json({
    message: err.message,
    // Never reveal stack traces in production
    ...(process.env.NODE_ENV !== "production" && { stack: err.stack }),
  });
};
