import dotenv from "dotenv";
import mongoose from "mongoose";
import User from "../src/models/user.model.js";
import UserKey from "../src/models/user-key.model.js";
import Products from "../src/models/products.model.js";
import Purchases from "../src/models/purchases.model.js";
import UserToken from "../src/models/user-token.model.js";
import bcrypt from "bcrypt";
import { generateKeyPair } from "../src/utils/cryptoUtils.js";

dotenv.config();

async function seedDatabase() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);

    console.log("[SEED]: CONNECTED TO MONGODB");

    const existingUsers = await User.countDocuments();
    const existingKeys = await UserKey.countDocuments();
    const existingProducts = await Products.countDocuments();
    const existingPurchases = await Purchases.countDocuments();
    const existingUserTokens = await UserToken.countDocuments();

    let user;
    const saltRounds = parseInt(process.env.BCRYPT_SALT_ROUNDS);

    // --- USERS SEEDING --- //
    console.log("[SEED]: START SEED USERS");
    if (existingUsers === 0) {
      console.log("[SEED]: NO USERS FOUND. CREATING DEMO USER...");
      const hashed = await bcrypt.hash("password123", saltRounds);

      user = new User({
        name: "Demo User",
        username: "demo.user",
        email: "demo@example.com",
        password: hashed,
        created_at: new Date(),
      });
      await user.save();
      console.log(`[SEED]: CREATED DEMO USER: ${user.username}`);
    } else {
      console.log(
        `[SEED]: FOUND ${existingUsers} EXISTING USER(S). SKIPPING USER SEEDING.`,
      );
      user = await User.findOne();
    }
    console.log("[SEED]: END SEED USERS");

    // --- USER_KEYS SEEDING --- //
    console.log("[SEED]: START SEED USER_KEYS");
    if (existingKeys === 0) {
      console.log("[SEED]: NO USER KEYS FOUND. CREATING DEMO USER KEY...");

      const { publicKey, privateKey } = await generateKeyPair();

      const demoKey = new UserKey({
        request_id: `PPSTR_${Date.now()}`,
        public_key: publicKey,
        private_key: privateKey,
      });

      await demoKey.save();
      console.log(`[SEED]: CREATED DEMO USER KEY: ${demoKey.public_key}`);
    } else {
      console.log(
        `[SEED]: FOUND ${existingKeys} EXISTING USER KEY(S). SKIPPING USER KEY SEEDING.`,
      );
    }

    // --- PRODUCTS SEEDING --- //

    let product;
    console.log("[SEED]: START SEED PRODUCTS");
    if (existingProducts === 0) {
      console.log("[SEED]: NO PRODUCTS FOUND. CREATING DEMO PRODCUTS...");

      product = new Products({
        product_data: {
          id: "demo-product-001",
          name: "Demo Product",
          description: "This is a demo product.",
        },
        total_stock: 100,
        remaining_stock: 100,
        starts_at: new Date(Date.now() + 1000 * 60 * 60),
        ends_at: new Date(Date.now() + 1000 * 60 * 60 * 2),
      });

      await product.save();
      console.log(
        `[SEED]: CREATED DEMO FOR PRODUCTS: ${product.product_data.name}`,
      );
    } else {
      console.log(
        `[SEED]: FOUND ${existingProducts} EXISTING PRODUCT(S). SKIPPING PRODUCT SEEDING.`,
      );
      product = await Products.findOne();
    }
    console.log("[SEED]: END SEED PRODUCTS");

    // --- PURCHASES SEEDING --- //
    console.log("[SEED]: START SEED PURCHASES");
    if (existingPurchases === 0) {
      console.log("[SEED]: NO PURCHASES FOUND. CREATING DEMO PURCHASES...");

      const demoPurchase = new Purchases({
        sale_id: product._id,
        user_id: user._id,
        quantity: 1,
        status: "SECURED",
      });

      await demoPurchase.save();
      console.log(`[SEED]: CREATED DEMO PURCHASE: ${demoPurchase._id}`);
    } else {
      console.log(
        `[SEED]: FOUND ${existingPurchases} EXISTING PURCHASE(S). SKIPPING PURCHASE SEEDING.`,
      );
    }
    console.log("[SEED]: END SEED PURCHASES");

    // --- USER TOKENS SEEDING --- //

    console.log("[SEED]: START SEED USER TOKENS");
    if (existingUserTokens === 0) {
      console.log("[SEED]: NO USER TOKENS FOUND. CREATING DEMO USER TOKEN...");

      const demoUserToken = new UserToken({
        user_id: user._id,
        token: "demo-token-123",
      });

      await demoUserToken.save();
      console.log(`[SEED]: CREATED DEMO USER TOKEN: ${demoUserToken.token}`);
    } else {
      console.log(
        `[SEED]: FOUND ${existingUserTokens} EXISTING USER TOKEN(S). SKIPPING USER TOKEN SEEDING.`,
      );
    }

    console.log("[SEED]: DATABASE SEEDING COMPLETED");
  } catch (error) {
    console.error("[SEED]: ERROR CONNECTING TO MONGODB", error);
  } finally {
    await mongoose.disconnect();
    console.log("[SEED]: DISCONNECTED FROM MONGODB");
  }
}

seedDatabase();
