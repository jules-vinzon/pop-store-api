import http from "k6/http";
import { check } from "k6";
import encoding from "k6/encoding";

const BASE_URL = "http://localhost:80/api";

export const options = {
  vus: 1000,
  iterations: 1000,
};

function generateRandomString(length = 6) {
  const chars =
    "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789";

  let result = "";

  for (let i = 0; i < length; i++) {
    result += chars.charAt(Math.floor(Math.random() * chars.length));
  }

  return result;
}

function generateRequestId() {
  return `PPSTR_${Date.now()}_${__VU}_${generateRandomString(6)}`;
}

function pemToArrayBuffer(pem) {
  const base64 = pem
    .replace("-----BEGIN PUBLIC KEY-----", "")
    .replace("-----END PUBLIC KEY-----", "")
    .replace(/\s/g, "");

  const binary = encoding.b64decode(base64);

  return new Uint8Array(binary).buffer;
}

async function encryptRequest(data, publicKeyPem) {
  const keyData = pemToArrayBuffer(publicKeyPem);

  const publicKey = await crypto.subtle.importKey(
    "spki",
    keyData,
    {
      name: "RSA-OAEP",
      hash: "SHA-256",
    },
    false,
    ["encrypt"],
  );

  const plaintext = new TextEncoder().encode(JSON.stringify(data));

  const encrypted = await crypto.subtle.encrypt(
    {
      name: "RSA-OAEP",
    },
    publicKey,
    plaintext,
  );

  return encoding.b64encode(encrypted);
}

export default async function () {
  const userNumber = String(__VU).padStart(4, "0");

  const username = `stressuser${userNumber}`;
  const password = "123@123";

  const requestId = generateRequestId();

  // --- GET KEY API ---
  const keyResponse = http.get(`${BASE_URL}/users/get_key/${requestId}`);

  check(keyResponse, {
    "public key request succeeded": (r) => r.status === 200,
  });

  if (keyResponse.status !== 200) {
    console.log(
      `[${username}] Public key request failed: ${keyResponse.status}`,
    );

    return;
  }

  const keyData = keyResponse.json();
  const publicKey = keyData.public_key;

  const encryptedData = await encryptRequest(
    {
      emailOrUsername: username,
      password,
    },
    publicKey,
  );

  console.log(`[${username}] request_id: ${requestId}`);

  console.log(`[${username}] encrypted data length: ${encryptedData.length}`);

  // --- LOG IN API --- //
  const loginResponse = http.post(
    `${BASE_URL}/users/login`,
    JSON.stringify({
      request_id: requestId,
      enc_data: encryptedData,
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  console.log(`[${username}] Login request sent`);

  check(loginResponse, {
    "login succeeded": (r) => r.status === 200,
  });

  console.log(`${username} login: ${loginResponse.status}`);


  // --- PURCHASE API ---
  const purchaseResponse = http.post(
    `${BASE_URL}/products/purchase`,
    JSON.stringify({
      request_id: generateRequestId(),
      sale_id: "6a86747f448536655be93c3d"
    }),
    {
      headers: {
        "Content-Type": "application/json",
      },
    },
  );

  console.log(`[${username}] purchase status: ${purchaseResponse.status}`);

  check(purchaseResponse, {
    "purchase request completed": (r) =>
      r.status === 200 || r.status === 400 || r.status === 409,
  });
}
