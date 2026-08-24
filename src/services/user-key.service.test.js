import { jest } from "@jest/globals";

jest.unstable_mockModule("../repositories/user-keys.repository.js", () => ({
  findOne: jest.fn(),
  insertOne: jest.fn(),
}));

jest.unstable_mockModule("../utils/cryptoUtils.js", () => ({
  generateKeyPair: jest.fn(),
  decryptRSA: jest.fn(),
}));

const userKeysRepository = await import(
  "../repositories/user-keys.repository.js"
);

const { generateKeyPair } = await import("../utils/cryptoUtils.js");

const { getUserKeyByUserId } = await import("./user.service.js");

describe("getUserKeyByUserId", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return existing public key", async () => {
    userKeysRepository.findOne.mockResolvedValue({
      request_id: "123",
      public_key: "existing-public-key",
      private_key: "existing-private-key",
    });

    const result = await getUserKeyByUserId("123");

    expect(result).toEqual({
      success: true,
      request_id: "123",
      public_key: "existing-public-key",
    });

    expect(userKeysRepository.findOne).toHaveBeenCalledWith({
      request_id: "123",
    });

    expect(generateKeyPair).not.toHaveBeenCalled();
    expect(userKeysRepository.insertOne).not.toHaveBeenCalled();
  });

  it("should generate and save a new key", async () => {
    userKeysRepository.findOne.mockResolvedValue(null);

    generateKeyPair.mockResolvedValue({
      publicKey: "new-public-key",
      privateKey: "new-private-key",
    });

    const result = await getUserKeyByUserId("123");

    expect(generateKeyPair).toHaveBeenCalled();

    expect(userKeysRepository.insertOne).toHaveBeenCalledWith(
      expect.objectContaining({
        request_id: "123",
        public_key: "new-public-key",
        private_key: "new-private-key",
      })
    );

    expect(result).toEqual({
      success: true,
      request_id: "123",
      public_key: "new-public-key",
    });
  });
});