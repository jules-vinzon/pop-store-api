import * as productRepository from "../repositories/products.repository.js";
import * as purchaseRepository from "../repositories/purchases.repository.js";
import * as userRepository from "../repositories/user.repository.js";
import * as userTokenRepository from "../repositories/user-tokens.repository.js";
import { purchaseQueue } from "../queues/purchase.queue.js";

import mongoose from "mongoose";
export async function getProducts(token) {
  const sale = await productRepository.findActiveFlashSales();
  console.log("[GET PRODUCTS][SERVICE]: CHECK ACTIVE PRODUCTS", sale);

  const userData = await userTokenRepository.findOne({ token });
  const userId = userData.user_id;

  const existingPurchase = await purchaseRepository.findDuplicatedPurchase(sale[0]._id, userId);
  console.log("[GET PRODUCTS][SERVICE]: CHECK EXISTING PURCHASE", existingPurchase);


  return {
    success: true,
    message: "Product stock fetched successfully.",
    data: sale,
    is_purchased: existingPurchase !== null
  };
}

export async function purchaseProduct(saleId, requestId, token) {
  const session = await mongoose.startSession();

  const userTokenData = await userTokenRepository.findOne({ token });

  if (!userTokenData) {
    const error = new Error("Invalid token");
    error.statusCode = 401;
    throw error;
  }

  const userId = userTokenData.user_id;

  const job = await purchaseQueue.add(
    "purchase-product",
    {
      saleId,
      userId,
      requestId,
    },
    {
      jobId: requestId,
      attempts: 3,
      backoff: {
        type: "exponential",
        delay: 1000,
      },
      removeOnComplete: true,
    },
  );

  console.log("END SERVICE");

  return {
    requestId: job.id,
    status: "QUEUED",
  };
}

export async function getPurchasesByUserId(userId) {
  return purchaseRepository.findPurchasesByUserId(userId);
}
