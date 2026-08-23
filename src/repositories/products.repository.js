import Products from "../models/products.model.js";

export async function findActiveFlashSales(saleId) {
  const now = new Date();

  const sales = await Products.find({
    starts_at: { $lte: now },
    ends_at: { $gte: now },
    remaining_stock: { $gt: 0 },
  }).lean();

  return sales;
}

export async function findActiveSale(saleId, session) {
  console.log("[PRODUCT REPOSITORY] SALE ID:", saleId);

  return await Products.findOne({
    _id: saleId,
    starts_at: { $lte: new Date() },
    ends_at: { $gt: new Date() },
  }).session(session);
}

export async function decrementStock(saleId, session) {
  return await Products.findOneAndUpdate(
    {
      _id: saleId,
      remaining_stock: { $gt: 0 },
    },
    {
      $inc: {
        remaining_stock: -1,
      },
    },
    {
      returnDocument: "after",
      session,
    },
  );
}
