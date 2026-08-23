import { Router } from "express";
import { getProducts, purchaseProduct, getPurchasesByUserId } from "../controllers/product.controller.js";
import { authenticate } from "../middlewares/auth.middleware.js";


const router = Router();

router.get("/", authenticate, getProducts);
router.post("/purchase", authenticate,  purchaseProduct);
router.get("/purchase_status/:id", authenticate, getPurchasesByUserId);

export default router;