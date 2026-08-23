import Purchase from "../models/purchases.model.js";

export async function createPurchase(data, session) {
  try {
    const [purchase] = await Purchase.create(
    [data],
    { session }
  );

  return purchase;
  } catch(error) {
    console.log("[CREATE PURCHASE][REPO]: SAVING ERROR", error)
  }
}

export async function findPurchasesByUserId(userId) {
  return await Purchase.find({ user_id: userId });
}

export async function findOne(query) {
  return await Purchase.findOne(query);
}

export async function findDuplicatedPurchase(saleId, userId) {
  return await Purchase.findOne({sale_id: saleId, user_id: userId})
}