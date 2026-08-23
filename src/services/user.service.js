import * as userRepository from "../repositories/user.repository.js";
import * as userKeysRepository from "../repositories/user-keys.repository.js";
import * as userTokensRepository from "../repositories/user-tokens.repository.js";
import { generateKeyPair, decryptRSA } from "../utils/cryptoUtils.js";
import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";

const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS);

export async function registerUser({ name, email, username, password }) {
  const existingEmail = await userRepository.findOne({ email });

  if (existingEmail) {
    const error = new Error("Email already exists");
    error.statusCode = 400;
    throw error;
  }

  const existingUsername = await userRepository.findOne({ username });

  if (existingUsername) {
    const error = new Error("Username already exists");
    error.statusCode = 400;
    throw error;
  }

  const hashedPassword = await bcrypt.hash(password, saltRounds);

  const user = await userRepository.create({
    name,
    email,
    username,
    password: hashedPassword,
  });

  return {
    success: true,
    message: "User registered successfully.",
  };
}

export async function getUserKeyByUserId(request_id) {
  const userKey = await userKeysRepository.findOne({ request_id });

  if (!userKey) {
    const { publicKey, privateKey } = await generateKeyPair();

    await userKeysRepository.insertOne({
      request_id: request_id,
      public_key: publicKey,
      private_key: privateKey,
      updated_at: new Date(),
    });

    return {
      success: true,
      request_id: request_id,
      public_key: publicKey,
    };
  } else {
    return {
      success: true,
      request_id: request_id,
      public_key: userKey.public_key,
    };
  }
}

export async function login({ enc_data, request_id, res }) {
  const keyData = await userKeysRepository.findOne({ request_id });
  console.log("[LOGIN SERVICE] CHECK ENC DATA", enc_data);

  if (!keyData) {
    const error = new Error("User key not found");
    error.statusCode = 400;
    throw error;
  }

  const privKey = keyData.private_key;
  const decryptedData = decryptRSA(privKey, enc_data);
  const parsed = JSON.parse(decryptedData.decrypted);

  const { emailOrUsername, password } = parsed;

  const user = await userRepository.findOne({
    $or: [{ email: emailOrUsername }, { username: emailOrUsername }],
  });

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 400;
    throw error;
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    const error = new Error("Invalid credentials");
    error.statusCode = 401;
    throw error;
  }

  const payload = { id: user.id };
  console.log("CHECK PAYLOAD", payload);

  const token = jwt.sign(payload, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  });

  const userTokenData = {
    user_id: user.id,
    token: token,
    created_at: new Date(),
  };

  await userTokensRepository.insertOne(userTokenData);

  res.cookie("access_token", token, {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
    maxAge: 15 * 60 * 1000,
  });

  return {
    success: true,
    message: "Login successful",
    user: {
      name: user.name,
    },
  };
}

export async function getUsers() {
  return userRepository.findAll();
}

export async function getUserById(id) {
  const user = await userRepository.findById(id);

  if (!user) {
    const error = new Error("User not found");
    error.statusCode = 404;

    throw error;
  }

  return user;
}

export async function logout(token, res) {

  const user = await userTokensRepository.deleteOne({ token: token });

  res.clearCookie("access_token", {
    httpOnly: true,
    secure: false,
    sameSite: "lax",
    path: "/",
  });

  return {
    success: true,
    message: "User has been logged out successfully.",
  };
}
