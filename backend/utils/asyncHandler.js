// Sends the errors of async controllers to the error middleware
const asyncHandler = (controller) => (req, res, next) => controller(req, res, next).catch(next);

module.exports = asyncHandler;
