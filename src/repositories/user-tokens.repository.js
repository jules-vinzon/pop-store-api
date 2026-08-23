import UserTokens from "../models/user-token.model.js";

export async function insertOne(userTokenData) {
  return await UserTokens.insertOne(userTokenData);
}

export async function findOne(query) {
  return await UserTokens.findOne(query);
}

export async function deleteOne(query) {
  return await UserTokens.deleteOne(query);
}