import { validationResult } from "express-validator";

export function validateRequest(req, res, next) {
  const errors = validationResult(req);

  if (!errors.isEmpty()) {
    const error = errors.array({ onlyFirstError: true })[0];

    return res.status(400).json({
      success: false,
      message: `There was an error on your request: ${error.msg}.`,
    });
  }

  next();
}