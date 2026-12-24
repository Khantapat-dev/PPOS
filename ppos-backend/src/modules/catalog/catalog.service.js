import { prisma } from "../../config/prisma.js";
import { HttpError, notFound } from "../../lib/http.js";
import { emptyToNull, toCents, fromCents } from "../../lib/validation.js";
import { serializable } from "../../lib/transaction.js";

const key = (merchantId, id) => ({ merchantId_id: { merchantId, id } });
export const productDto = ({ priceCents, ...product }) => ({ ...product, price: fromCents(priceCents) });
export const getCategories = merchantId => prisma.category.findMany({ where: { merchantId }, orderBy: { name: "asc" } });
export const createCategory = (merchantId, body) => prisma.category.create({ data: { merchantId, ...body } });
export const updateCategory = (merchantId, id, body) => prisma.category.update({ where: key(merchantId, id), data: body });
export const deleteCategory = (merchantId, id) => prisma.category.delete({ where: key(merchantId, id) });

export async function listProducts(merchantId, filters) {
  const { includeInactive, categoryId, search, limit, offset } = filters;
  const rows = await prisma.product.findMany({
    where: { merchantId, ...(!includeInactive ? { isActive: true } : {}), ...(categoryId ? { categoryId } : {}),
      ...(search ? { OR: ["name", "description", "sku", "barcode"].map(field => ({ [field]: { contains: search, mode: "insensitive" } })) } : {}) },
    orderBy: [{ name: "asc" }, { id: "asc" }], take: limit, skip: offset,
  });
  return rows.map(productDto);
}

export async function getProduct(merchantId, id, includeInactive = false) {
  const product = await prisma.product.findFirst({ where: { merchantId, id, ...(!includeInactive ? { isActive: true } : {}) } });
  if (!product) notFound("Product not found");
  return productDto(product);
}

function productData(body) {
  const { price, sku, barcode, ...rest } = body;
  return { ...rest, ...(price !== undefined ? { priceCents: toCents(price) } : {}),
    ...(sku !== undefined ? { sku: emptyToNull(sku) } : {}),
    ...(barcode !== undefined ? { barcode: emptyToNull(barcode) } : {}) };
}

async function verifyCategory(tx, merchantId, categoryId) {
  if (!(await tx.category.findUnique({ where: key(merchantId, categoryId) }))) notFound("Category not found");
}

export async function createProduct(auth, body) {
  const { merchantId, userId } = auth;
  return serializable(async tx => {
    await verifyCategory(tx, merchantId, body.categoryId);
    const product = await tx.product.create({ data: { merchantId, ...productData(body) } });
    if (product.stock > 0) await tx.stockMovement.create({ data: {
      merchantId, userId, productId: product.id, type: "IN", beforeStock: 0,
      afterStock: product.stock, quantity: product.stock, reason: "Opening stock",
    } });
    return productDto(product);
  });
}

export async function updateProduct(merchantId, id, body) {
  return serializable(async tx => {
    if (body.categoryId) await verifyCategory(tx, merchantId, body.categoryId);
    return productDto(await tx.product.update({ where: key(merchantId, id), data: productData(body) }));
  });
}

export async function adjustStock(auth, body) {
  const { merchantId, userId } = auth;
  return serializable(async tx => {
    const product = await tx.product.findUnique({ where: key(merchantId, body.productId) });
    if (!product) notFound("Product not found");
    const beforeStock = product.stock;
    const afterStock = body.type === "IN" ? beforeStock + body.quantity :
      body.type === "OUT" ? beforeStock - body.quantity : body.quantity;
    if (afterStock < 0 || afterStock > 1_000_000 || afterStock === beforeStock) throw new HttpError(400, "Invalid stock adjustment");
    const updated = await tx.product.update({ where: key(merchantId, product.id), data: { stock: afterStock } });
    await tx.stockMovement.create({ data: { merchantId, userId, productId: product.id, type: body.type,
      beforeStock, afterStock, quantity: afterStock - beforeStock, reason: body.reason } });
    return productDto(updated);
  });
}

export const listMovements = (merchantId, { productId, limit, offset }) => prisma.stockMovement.findMany({
  where: { merchantId, ...(productId ? { productId } : {}) },
  orderBy: [{ createdAt: "desc" }, { id: "asc" }], take: limit, skip: offset,
});
