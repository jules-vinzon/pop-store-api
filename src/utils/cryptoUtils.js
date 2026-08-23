import crypto from "crypto";
import jwt from "jsonwebtoken";
import dotenv from "dotenv";

dotenv.config();

const generateKeyPair = () => {
  return new Promise((resolve, reject) => {
    crypto.generateKeyPair(
      "rsa",
      {
        modulusLength: 2048,
        publicKeyEncoding: {
          type: "spki",
          format: "pem",
        },
        privateKeyEncoding: {
          type: "pkcs8",
          format: "pem",
        },
      },
      (err, publicKey, privateKey) => {
        if (err) reject(err);
        else resolve({ publicKey, privateKey });
      },
    );
  });
};

const decryptRSA = (privateKey, encryptedString) => {
  console.log("START TO DECRYPT");

  let response = {};
  try {
    const buffer = Buffer.from(encryptedString, "base64");

    const decrypted = crypto.privateDecrypt(
      {
        key: privateKey,
        padding: crypto.constants.RSA_PKCS1_OAEP_PADDING,
        oaepHash: "sha256",
      },
      buffer,
    );

    response.decrypted = decrypted.toString("utf8");
    response.valid = true;
  } catch (e) {
    response.valid = false;
    console.error("[DECRYPT RSA] DECRYPTION ERROR:", e);
  }

  return response;
};

export { generateKeyPair, decryptRSA };
