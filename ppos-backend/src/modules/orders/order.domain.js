import { HttpError } from "../../lib/http.js";
import { checkedMoney, toCents } from "../../lib/validation.js";

export function consolidateItems(items) {
  const entries = new Map();

  for (const { productId, quantity, expectedUnitPrice } of items) {
    const previous = entries.get(productId);

    const total = (previous?.quantity ?? 0) + quantity;

    if (total > 1_000_000) {
      throw new HttpError(400, "Quantity exceeds limit");
    }

    if (
      previous?.expectedUnitPrice !== undefined &&
      expectedUnitPrice !== undefined &&
      toCents(previous.expectedUnitPrice) !== toCents(expectedUnitPrice)
    ) {
      throw new HttpError(400, "Conflicting expected prices");
    }

    const price = expectedUnitPrice ?? previous?.expectedUnitPrice;

    entries.set(productId, {
      productId,
      quantity: total,
      ...(price !== undefined && {
        expectedUnitPrice: price,
      }),
    });
  }

  return [...entries.values()].sort((a, b) =>
    a.productId.localeCompare(b.productId),
  );
}

export function calculateOrder(items, products, discountCents) {
  const byId = new Map(products.map((product) => [product.id, product]));

  const lines = consolidateItems(items).map(
    ({ productId, quantity, expectedUnitPrice }) => {
      const product = byId.get(productId);

      if (!product || !product.isActive) {
        throw new HttpError(404, "Product not found or inactive");
      }

      if (product.stock < quantity) {
        throw new HttpError(409, "Insufficient stock: " + product.name);
      }

      // ตรวจสอบว่าราคาเปลี่ยนแปลงหรือไม่
      if (
        expectedUnitPrice !== undefined &&
        toCents(expectedUnitPrice) !== product.priceCents
      ) {
        throw new HttpError(
          409,
          `Price changed: ${product.name}. Please review your cart.`,
        );
      }

      return {
        productId,
        name: product.name,
        sku: product.sku,
        barcode: product.barcode,
        priceCents: product.priceCents,
        quantity,
        totalCents: checkedMoney(product.priceCents * quantity),
      };
    },
  );

  const subtotalCents = checkedMoney(
    lines.reduce((sum, line) => sum + line.totalCents, 0),
  );

  if (discountCents > subtotalCents) {
    throw new HttpError(400, "Discount exceeds subtotal");
  }

  return {
    lines,
    subtotalCents,
    discountCents,
    totalCents: subtotalCents - discountCents,
  };
}

export function calculatePayment(totalCents, method, cashReceived) {
  const receivedCents = method === "CASH" ? cashReceived : totalCents;
  if (!Number.isInteger(receivedCents) || receivedCents < totalCents)
    throw new HttpError(400, "Insufficient received amount");
  return {
    method,
    amountCents: totalCents,
    receivedCents,
    changeCents: receivedCents - totalCents,
  };
}
