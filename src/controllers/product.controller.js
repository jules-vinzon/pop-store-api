import * as productService from "../services/product.service.js";

export async function getProducts(req, res, next) {
  try {
    const token = req.cookies.access_token;
    const result = await productService.getProducts(token);

    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

export async function purchaseProduct(req, res, next) {
  try {
    console.log("[PRODUCT CONTROLLER] PURCHASE PRODUCT REQUEST BODY:", req.body);
    const saleId = req.body.sale_id;
    const requestId = req.body.request_id;
    const token = req.cookies.access_token;

    const response = await productService.purchaseProduct(saleId, requestId, token);

    return res.status(200).json(response);
  } catch (error) {
    console.error("[PRODUCT CONTROLLER]: CHECK ERROR", error)
    return next(error);
  }
}

export async function getPurchasesByUserId(req, res, next) {
  try {
    console.log("[PRODUCT CONTROLLER] GET PURCHASES BY USER ID REQUEST PARAMS:", req.params);
    const userId = req.params.id;
    const purchases = await productService.getPurchasesByUserId(userId);

    return res.status(200).json({
      success: true,
      message: "Purchases fetched successfully.",
      data: purchases,
    });
  } catch (error) {
    return next(error);
  }
}