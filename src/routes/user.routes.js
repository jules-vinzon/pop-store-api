import { Router } from "express";

import {
  registerUsers,
  getUsers,
  getUserById,
  getUserKeyByUserId,
  loginUser,
  logoutUser
} from "../controllers/user.controller.js";

import { registerUserValidator } from "../middlewares/validators/user.validator.js";
import { validateRequest } from "../middlewares/validation-result.middleware.js";


const router = Router();

router.post("/register", registerUserValidator, validateRequest, registerUsers);

router.get("/", getUsers);
router.get("/:id", getUserById);
router.get("/get_key/:id", getUserKeyByUserId);
router.post("/login", loginUser);
router.post("/logout", logoutUser);


export default router;