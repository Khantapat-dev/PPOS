const ORDER_STATUS = {
  PENDING: "PENDING",
  PAID: "PAID",
  CANCELLED: "CANCELLED",
};

const PAYMENT_METHOD = {
  CASH: "CASH",
  QR: "QR",
};

const generateOrderNo = (orders) => {
  const lastNumber = orders.reduce((max, order) => {
    const number = Number(order.orderNo.split("-").pop());

    return Math.max(max, number || 0);
  }, 0);

  return `ORD-${String(lastNumber + 1).padStart(6, "0")}`;
};

const buildOrder = (body, database) => {
  const orderInformation = validateOrderInformation(body);
  if (!Array.isArray(body.items) || !body.items.length) {
    throw new Error("ไม่มีรายการสินค้า");
  }

  const productIds = new Set();

  const items = body.items.map((item) => {
    const product = database.products.find(
      (product) => product.id === item.productId,
    );

    if (!product || !product.isActive) {
      throw new Error("ไม่พบสินค้าที่สามารถขายได้");
    }

    if (productIds.has(product.id)) {
      throw new Error("รายการสินค้าซ้ำ");
    }

    productIds.add(product.id);

    if (
      !Number.isInteger(item.quantity) ||
      item.quantity <= 0 ||
      item.quantity > product.stock
    ) {
      throw new Error(`สินค้า ${product.name} มีจำนวนไม่เพียงพอ`);
    }

    return {
      productId: product.id,
      sku: product.sku,
      name: product.name,
      description: product.description,
      image: product.image,
      price: product.price,
      quantity: item.quantity,
      total: (Math.round(product.price * 100) * item.quantity) / 100,
    };
  });

  const subtotal =
    items.reduce((sum, item) => sum + Math.round(item.total * 100), 0) / 100;

  const discount = Number(body.discount ?? 0);

  if (!Number.isFinite(discount) || discount < 0 || discount > subtotal) {
    throw new Error("ส่วนลดไม่ถูกต้อง");
  }

  const roundedDiscount = Math.round(discount * 100) / 100;

  return {
    id: crypto.randomUUID(),
    orderNo: generateOrderNo(database.orders),
    createdAt: new Date().toISOString(),
    paidAt: null,
    cashier: database.settings?.cashier?.name ?? "John Doe",
    status: ORDER_STATUS.PENDING,
    ...orderInformation,
    items,
    subtotal,
    discount: roundedDiscount,
    total:
      (Math.round(subtotal * 100) - Math.round(roundedDiscount * 100)) / 100,
    payment: null,
  };
};

const validateOrderInformation = (body = {}) => {
  const customer = {
    name: String(body.customer?.name ?? "").trim(),
    phone: String(body.customer?.phone ?? "").trim(),
  };

  const note = String(body.note ?? "").trim();

  const dueDate = String(body.dueDate ?? "").trim();

  if (customer.name.length > 150) {
    throw new Error("ชื่อลูกค้าต้องไม่เกิน 150 ตัวอักษร");
  }

  if (customer.phone.length > 30) {
    throw new Error("เบอร์โทรศัพท์ต้องไม่เกิน 30 ตัวอักษร");
  }

  if (note.length > 1000) {
    throw new Error("หมายเหตุต้องไม่เกิน 1,000 ตัวอักษร");
  }

  if (dueDate) {
    const isValidFormat = /^\d{4}-\d{2}-\d{2}$/.test(dueDate);

    const date = new Date(`${dueDate}T00:00:00Z`);

    if (
      !isValidFormat ||
      Number.isNaN(date.getTime()) ||
      date.toISOString().slice(0, 10) !== dueDate
    ) {
      throw new Error("วันที่ครบกำหนดชำระเงินไม่ถูกต้อง");
    }
  }

  return {
    customer,
    note,
    dueDate: dueDate || null,
  };
};

export { ORDER_STATUS, PAYMENT_METHOD, generateOrderNo, buildOrder, validateOrderInformation };
