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

export { validateProduct };