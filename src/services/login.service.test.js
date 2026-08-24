import { jest } from "@jest/globals";

jest.unstable_mockModule("../repositories/user-keys.repository.js", () => ({
  findOne: jest.fn(),
}));

jest.unstable_mockModule("../repositories/user.repository.js", () => ({
  findOne: jest.fn(),
}));

jest.unstable_mockModule("../repositories/user-tokens.repository.js", () => ({
  insertOne: jest.fn(),
}));

jest.unstable_mockModule("../utils/cryptoUtils.js", () => ({
  decryptRSA: jest.fn(),
  generateKeyPair: jest.fn(),
}));

jest.unstable_mockModule("bcrypt", () => ({
  default: {
    compare: jest.fn(),
  },
}));

jest.unstable_mockModule("jsonwebtoken", () => ({
  default: {
    sign: jest.fn(),
  },
}));

const userKeysRepository = await import(
  "../repositories/user-keys.repository.js"
);

const userRepository = await import("../repositories/user.repository.js");

const userTokensRepository = await import(
  "../repositories/user-tokens.repository.js"
);

const { decryptRSA } = await import("../utils/cryptoUtils.js");

const bcrypt = await import("bcrypt");

const jwt = await import("jsonwebtoken");

const { login } = await import("./user.service.js");

describe("login", () => {
  beforeEach(() => {
    jest.clearAllMocks();

    process.env.JWT_SECRET = "test-secret";
    process.env.JWT_EXPIRES_IN = "15m";
  });

  it("should login successfully with valid credentials", async () => {
    const res = {
      cookie: jest.fn(),
    };

    userKeysRepository.findOne.mockResolvedValue({
      request_id: "request-123",
      private_key: "private-key",
    });

    decryptRSA.mockReturnValue({
      decrypted: JSON.stringify({
        emailOrUsername: "test@example.com",
        password: "password123",
      }),
    });

    userRepository.findOne.mockResolvedValue({
      id: "user-123",
      name: "Jules",
      email: "test@example.com",
      password: "hashed-password",
    });

    bcrypt.default.compare.mockResolvedValue(true);

    jwt.default.sign.mockReturnValue("test-jwt-token");

    userTokensRepository.insertOne.mockResolvedValue({
      acknowledged: true,
    });

    const result = await login({
      enc_data: "encrypted-data",
      request_id: "request-123",
      res,
    });

    expect(userKeysRepository.findOne).toHaveBeenCalledWith({
      request_id: "request-123",
    });

    expect(decryptRSA).toHaveBeenCalledWith(
      "private-key",
      "encrypted-data"
    );

    expect(userRepository.findOne).toHaveBeenCalledWith({
      $or: [
        { email: "test@example.com" },
        { username: "test@example.com" },
      ],
    });

    expect(bcrypt.default.compare).toHaveBeenCalledWith(
      "password123",
      "hashed-password"
    );

    expect(jwt.default.sign).toHaveBeenCalledWith(
      { id: "user-123" },
      "test-secret",
      {
        expiresIn: "15m",
      }
    );

    expect(userTokensRepository.insertOne).toHaveBeenCalledWith(
      expect.objectContaining({
        user_id: "user-123",
        token: "test-jwt-token",
      })
    );

    expect(res.cookie).toHaveBeenCalledWith(
      "access_token",
      "test-jwt-token",
      expect.objectContaining({
        httpOnly: true,
        secure: false,
        sameSite: "lax",
      })
    );

    expect(result).toEqual({
      success: true,
      message: "Login successful",
      user: {
        name: "Jules",
      },
    });
  });

  it("should throw an error when user key is not found", async () => {
    const res = {
      cookie: jest.fn(),
    };

    userKeysRepository.findOne.mockResolvedValue(null);

    await expect(
      login({
        enc_data: "encrypted-data",
        request_id: "request-123",
        res,
      })
    ).rejects.toMatchObject({
      message: "User key not found",
      statusCode: 400,
    });

    expect(userKeysRepository.findOne).toHaveBeenCalledWith({
      request_id: "request-123",
    });

    expect(decryptRSA).not.toHaveBeenCalled();
    expect(userRepository.findOne).not.toHaveBeenCalled();
  });

  it("should throw an error when user is not found", async () => {
    const res = {
      cookie: jest.fn(),
    };

    userKeysRepository.findOne.mockResolvedValue({
      request_id: "request-123",
      private_key: "private-key",
    });

    decryptRSA.mockReturnValue({
      decrypted: JSON.stringify({
        emailOrUsername: "unknown@example.com",
        password: "password123",
      }),
    });

    userRepository.findOne.mockResolvedValue(null);

    await expect(
      login({
        enc_data: "encrypted-data",
        request_id: "request-123",
        res,
      })
    ).rejects.toMatchObject({
      message: "User not found",
      statusCode: 400,
    });

    expect(bcrypt.default.compare).not.toHaveBeenCalled();
    expect(jwt.default.sign).not.toHaveBeenCalled();
    expect(userTokensRepository.insertOne).not.toHaveBeenCalled();
  });

  it("should throw an error when password is invalid", async () => {
    const res = {
      cookie: jest.fn(),
    };

    userKeysRepository.findOne.mockResolvedValue({
      request_id: "request-123",
      private_key: "private-key",
    });

    decryptRSA.mockReturnValue({
      decrypted: JSON.stringify({
        emailOrUsername: "test@example.com",
        password: "wrong-password",
      }),
    });

    userRepository.findOne.mockResolvedValue({
      id: "user-123",
      name: "Jules",
      password: "hashed-password",
    });

    bcrypt.default.compare.mockResolvedValue(false);

    await expect(
      login({
        enc_data: "encrypted-data",
        request_id: "request-123",
        res,
      })
    ).rejects.toMatchObject({
      message: "Invalid credentials",
      statusCode: 401,
    });

    expect(jwt.default.sign).not.toHaveBeenCalled();
    expect(userTokensRepository.insertOne).not.toHaveBeenCalled();
    expect(res.cookie).not.toHaveBeenCalled();
  });
});