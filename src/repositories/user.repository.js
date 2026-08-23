import User from "../models/user.model.js";

export async function findOne(filter) {
  return await User.findOne(filter);
}

export async function create(userData) {
  const user = new User(userData);
  return user.save();
}

