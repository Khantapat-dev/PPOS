const validateProduct = (body, categories) => {
  const name = String(body.name ?? "").trim();

  const description = String(
    body.description ?? ""
  ).trim();

  const price = Number(body.price);

  const category = categories.find(
    (item) =>
      String(item.id) === String(body.categoryId)
  );

  if (!name) {
    throw new Error("กรุณาระบุชื่อสินค้า");
  }

  if (
    body.price === "" ||
    body.price == null ||
    !Number.isFinite(price) ||
    price < 0
  ) {
    throw new Error("ราคาสินค้าไม่ถูกต้อง");
  }

  if (!category) {
    throw new Error("กรุณาเลือกหมวดหมู่สินค้า");
  }

  return {
    name,
    description,
    price: Math.round(price * 100) / 100,
    categoryId: category.id,
    image: String(body.image ?? "").trim(),
    isActive: body.isActive !== false,
  };
};

const generateSKU = (products = []) => {
  const lastNumber = products.reduce((max, product) => {
    const match = /^PRD(\d+)$/i.exec(product.sku ?? "");

    const number = match ? Number(match[1]) : 0;

    return Math.max(max, number);
  }, 0);

  return `PRD${String(lastNumber + 1).padStart(4, "0")}`;
};

const validateProductCodes = (
  body,
  products = [],
  productId = null,
) => {
  const sku = String(body.sku ?? "")
    .trim()
    .toUpperCase();

  const barcode = String(body.barcode ?? "").trim();

  if (!sku) {
    throw new Error("กรุณาระบุรหัสสินค้า");
  }

  if (sku.length > 50) {
    throw new Error("รหัสสินค้าต้องไม่เกิน 50 ตัวอักษร");
  }

  if (barcode.length > 100) {
    throw new Error("บาร์โค้ดต้องไม่เกิน 100 ตัวอักษร");
  }

  const otherProducts = products.filter(
    (product) => product.id !== productId,
  );

  const duplicateSKU = otherProducts.some(
    (product) =>
      String(product.sku ?? "").trim().toUpperCase() === sku,
  );

  if (duplicateSKU) {
    throw new Error("รหัสสินค้านี้ถูกใช้งานแล้ว");
  }

  const duplicateBarcode =
    barcode &&
    otherProducts.some(
      (product) =>
        String(product.barcode ?? "").trim() === barcode,
    );

  if (duplicateBarcode) {
    throw new Error("บาร์โค้ดนี้ถูกใช้งานแล้ว");
  }

  return {
    sku,
    barcode,
  };
};

export { validateProduct, generateSKU, validateProductCodes };