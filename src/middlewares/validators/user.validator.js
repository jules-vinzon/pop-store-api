import { body } from "express-validator";

export const registerUserValidator = [
  body("username")
    .notEmpty()
    .withMessage("username is required")
    .bail()
    .isLength({ min: 3 })
    .withMessage("username must be at least 3 characters long"),

  body("email")
    .notEmpty()
    .withMessage("email is required")
    .bail()
    .isEmail()
    .withMessage("Invalid email format"),

  body("password")
    .notEmpty()
    .withMessage("password is required")
    .bail()
    .isLength({ min: 6 })
    .withMessage("password must be at least 6 characters long"),

  body("name")
    .notEmpty()
    .withMessage("name is required")
    .bail()
    .isLength({ min: 3 })
    .withMessage("name must be at least 3 characters long"),
];