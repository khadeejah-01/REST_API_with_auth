// Wraps an async route handler so any rejected promise goes to next(err)
// -> no try/catch needed in every controller.
const asyncHandler = (fn) => (req, res, next) => {
  Promise.resolve(fn(req, res, next)).catch(next);
};

module.exports = asyncHandler;
