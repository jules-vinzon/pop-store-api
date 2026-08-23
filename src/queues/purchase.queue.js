import { Queue, Worker } from "bullmq";
import redis from "../config/redis.js";
import mongoose from "mongoose";
import * as purchaseRepository from "../repositories/purchases.repository.js";
import * as productRepository from "../repositories/products.repository.js";
import { publishPurchaseStatusOnce } from "../utils/mqtt-helper.js";

export const purchaseQueue = new Queue("purchase", {
  connection: redis,
});

export const purchaseWorker = new Worker(
  "purchase",
  async (job) => {
    console.log("START QUEUE WORK");
    const { saleId, userId, requestId } = job.data;

    await publishPurchaseStatusOnce(requestId, "PROCESSING");

    const session = await mongoose.startSession();

    try {
      let purchase;
      let remainingStock;

      await session.withTransaction(async () => {
        const existingPurchase = await purchaseRepository.findOne({
          user_id: userId,
          sale_id: saleId,
        });

        if (existingPurchase) {
          throw new Error("User has already purchased this product");
        }

        const updatedSale = await productRepository.decrementStock(
          saleId,
          session,
        );

        console.log("[PURCHASE WORKER] UPDATED SALE:", updatedSale);

        if (!updatedSale) {
          throw new Error("Sold out");
        }

        remainingStock = updatedSale.remaining_stock;

        purchase = await purchaseRepository.createPurchase(
          {
            user_id: userId,
            sale_id: saleId,
            request_id: requestId,
            quantity: 1,
            status: "SECURED",
          },
          session,
        );
      });

      console.log("CHECK PURCHASE RESULT", purchase);

      await publishPurchaseStatusOnce(requestId, "SECURED", {
        purchase,
        remaining_stock: remainingStock,
      });
      
      return purchase;
    } catch (error) {
      console.error("[QUEUE]: CHECK ERROR", error);
      await publishPurchaseStatusOnce(requestId, "CANCELLED", {
        message: error.message,
      });

      throw error;
    } finally {
      await session.endSession();
    }
  },
  {
    connection: redis,
    concurrency: 10,
  },
);
