import * as userService from "../services/user.service.js";
import UserKey from "../models/user-key.model.js";
import User from "../models/user.model.js";
import bcrypt from "bcrypt";

const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS);

export async function registerUsers(req, res, next) {
  try {
    const user = await userService.registerUser(req.body);

    return res.status(201).json({
      user,
    });
  } catch (error) {
    return next(error);
  }
}

export async function getUserKeyByUserId(req, res, next) {
  try {
    const request_id = req.params.id;
    const userKey = await userService.getUserKeyByUserId(request_id);

    return res.status(200).json(userKey);
  } catch (error) {
    return next(error);
  }
}

export async function loginUser(req, res, next) {
  try {
    const { enc_data, request_id } = req.body;

    const user = await userService.login({ enc_data, request_id, res });

    return res.status(200).json(user);
  } catch (error) {
    console.error ("[LOGIN][CONTROLLER]: CHECK ERROR", error)
    return next(error);
  }
}

export async function logoutUser(req, res, next) {
  try {
    const token = req.cookies.access_token;

    const user = await userService.logout(token, res);

    return res.status(200).json(user);
  } catch (error) {
    console.error ("[LOGOUT][CONTROLLER]: CHECK ERROR", error)
    return next(error);
  }
}

export async function getUsers(req, res) {
  const users = await userService.getUsers();

  res.status(200).json({
    data: users,
  });
}

export async function getUserById(req, res) {
  const { id } = req.params;

  const user = await userService.getUserById(id);

  res.status(200).json({
    data: user,
  });
}
