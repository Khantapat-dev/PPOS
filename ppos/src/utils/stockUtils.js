const LOW_STOCK_THRESHOLD = 5;

const STOCK_MOVEMENT_TYPE = {
  INITIAL: "INITIAL",
  IN: "IN",
  OUT: "OUT",
  ADJUSTMENT: "ADJUSTMENT",
  SALE: "SALE",
};

const getStockStatus = (
  stock,
  threshold = LOW_STOCK_THRESHOLD,
) => {
  if (stock <= 0) return "OUT_OF_STOCK";

  if (stock <= threshold) return "LOW_STOCK";

  return "IN_STOCK";
};

const createStockMovement = ({
  product,
  type,
  beforeStock,
  afterStock,
  reason = "",
  referenceId = null,
}) => {
  return {
    id: crypto.randomUUID(),

    productId: product.id,
    productName: product.name,

    type,

    quantity: afterStock - beforeStock,

    beforeStock,
    afterStock,

    reason,
    referenceId,

    createdBy: "John Doe",
    createdAt: new Date().toISOString(),
  };
};

export {
  LOW_STOCK_THRESHOLD,
  STOCK_MOVEMENT_TYPE,
  getStockStatus,
  createStockMovement,
};
