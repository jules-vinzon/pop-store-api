import { jest } from "@jest/globals";

jest.unstable_mockModule("../repositories/user-tokens.repository.js", () => ({
  findOne: jest.fn(),
}));

jest.unstable_mockModule("../queues/purchase.queue.js", () => ({
  purchaseQueue: {
    add: jest.fn(),
  },
}));

const userTokenRepository = await import(
  "../repositories/user-tokens.repository.js"
);

const { purchaseQueue } = await import("../queues/purchase.queue.js");

const { purchaseProduct } = await import("./product.service.js");

describe("purchaseProduct", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should queue a purchase successfully", async () => {
    userTokenRepository.findOne.mockResolvedValue({
      token: "test-token",
      user_id: "user-123",
    });

    purchaseQueue.add.mockResolvedValue({
      id: "request-123",
    });

    const result = await purchaseProduct(
      "sale-123",
      "request-123",
      "test-token"
    );

    expect(userTokenRepository.findOne).toHaveBeenCalledWith({
      token: "test-token",
    });

    expect(purchaseQueue.add).toHaveBeenCalledWith(
      "purchase-product",
      {
        saleId: "sale-123",
        userId: "user-123",
        requestId: "request-123",
      },
      {
        jobId: "request-123",
        attempts: 3,
        backoff: {
          type: "exponential",
          delay: 1000,
        },
        removeOnComplete: true,
      }
    );

    expect(result).toEqual({
      requestId: "request-123",
      status: "QUEUED",
    });
  });

  it("should throw an error when token is invalid", async () => {
    userTokenRepository.findOne.mockResolvedValue(null);

    await expect(
      purchaseProduct(
        "sale-123",
        "request-123",
        "invalid-token"
      )
    ).rejects.toMatchObject({
      message: "Invalid token",
      statusCode: 401,
    });

    expect(userTokenRepository.findOne).toHaveBeenCalledWith({
      token: "invalid-token",
    });

    expect(purchaseQueue.add).not.toHaveBeenCalled();
  });
});