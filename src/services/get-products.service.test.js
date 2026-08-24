import { jest } from "@jest/globals";

jest.unstable_mockModule("../repositories/products.repository.js", () => ({
  findActiveFlashSales: jest.fn(),
}));

jest.unstable_mockModule("../repositories/user-tokens.repository.js", () => ({
  findOne: jest.fn(),
}));

jest.unstable_mockModule("../repositories/purchases.repository.js", () => ({
  findDuplicatedPurchase: jest.fn(),
}));

jest.unstable_mockModule("../utils/mqtt-helper.js", () => ({
  mqttClient: {
    publish: jest.fn(),
    subscribe: jest.fn(),
    on: jest.fn(),
    end: jest.fn(),
  },

  publishPurchaseStatusOnce: jest.fn(),
}));

jest.unstable_mockModule("../config/redis.js", () => ({
  default: {
    get: jest.fn(),
    set: jest.fn(),
    del: jest.fn(),
  },
}));

const productRepository =
  await import("../repositories/products.repository.js");

const userTokenRepository =
  await import("../repositories/user-tokens.repository.js");

const purchaseRepository =
  await import("../repositories/purchases.repository.js");

const { getProducts } = await import("./product.service.js");

describe("getProducts", () => {
  beforeEach(() => {
    jest.clearAllMocks();
  });

  it("should return products with is_purchased true when user already purchased", async () => {
    const sale = [
      {
        _id: "sale-123",
        product_data: {
          name: "Limited Edition Product",
        },
        total_stock: 100,
        remaining_stock: 50,
      },
    ];

    productRepository.findActiveFlashSales.mockResolvedValue(sale);

    userTokenRepository.findOne.mockResolvedValue({
      token: "test-token",
      user_id: "user-123",
    });

    purchaseRepository.findDuplicatedPurchase.mockResolvedValue({
      _id: "purchase-123",
      sale_id: "sale-123",
      user_id: "user-123",
    });

    const result = await getProducts("test-token");

    expect(result).toEqual({
      success: true,
      message: "Product stock fetched successfully.",
      data: sale,
      is_purchased: true,
    });

    expect(productRepository.findActiveFlashSales).toHaveBeenCalled();

    expect(userTokenRepository.findOne).toHaveBeenCalledWith({
      token: "test-token",
    });

    expect(purchaseRepository.findDuplicatedPurchase).toHaveBeenCalledWith(
      "sale-123",
      "user-123",
    );
  });

  it("should return products with is_purchased false when user has not purchased", async () => {
    const sale = [
      {
        _id: "sale-123",
        product_data: {
          name: "Limited Edition Product",
        },
        total_stock: 100,
        remaining_stock: 50,
      },
    ];

    productRepository.findActiveFlashSales.mockResolvedValue(sale);

    userTokenRepository.findOne.mockResolvedValue({
      token: "test-token",
      user_id: "user-123",
    });

    purchaseRepository.findDuplicatedPurchase.mockResolvedValue(null);

    const result = await getProducts("test-token");

    expect(result).toEqual({
      success: true,
      message: "Product stock fetched successfully.",
      data: sale,
      is_purchased: false,
    });

    expect(purchaseRepository.findDuplicatedPurchase).toHaveBeenCalledWith(
      "sale-123",
      "user-123",
    );
  });
});
