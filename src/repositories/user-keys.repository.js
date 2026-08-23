import UserKeys from "../models/user-key.model.js";

export async function findOne(filter) {
  return await UserKeys.findOne(filter);
}

export async function insertOne(userKeyData) {
  return await UserKeys.insertOne(userKeyData);
}

