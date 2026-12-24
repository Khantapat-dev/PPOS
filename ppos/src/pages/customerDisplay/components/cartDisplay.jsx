import { ShoppingBag, Package } from "lucide-react";
import { formatCurrency } from "../../../utils/formatCurrency";

const CartDisplay = ({ display }) => {
  const { items = [], subtotal = 0, discount = 0, total = 0 } = display;

  const totalQuantity = items.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="mx-auto grid min-h-full max-w-400 grid-cols-1 gap-4 p-4 lg:h-full lg:grid-cols-[3fr_2fr] lg:p-6">
      {/* Product List */}
      <section className="flex min-h-0 min-w-0 flex-col gap-4">
        {/* Section Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold md:text-3xl">รายการสินค้า</h1>

            <p className="mt-1 text-text-secondary">{items.length} รายการ</p>
          </div>

          <ShoppingBag size={28} className="text-primary" />
        </div>

        {/* Items */}
        <div className="min-h-0 flex-1 space-y-3 lg:overflow-y-auto">
          {items.map((item) => (
            <article
              key={item.id}
              className="flex items-center gap-3 rounded-xl border border-border bg-white p-3 md:gap-5 md:p-4"
            >
              {/* Product Image */}
              <div className="flex size-16 shrink-0 items-center justify-center overflow-hidden rounded-lg bg-background md:size-24">
                {item.image ? (
                  <img
                    src={item.image}
                    alt={item.name}
                    className="size-full object-contain"
                  />
                ) : (
                  <Package size={28} className="text-disabled" />
                )}
              </div>

              {/* Product Information */}
              <div className="min-w-0 flex-1">
                <h2 className="break-words text-base font-semibold md:text-xl">
                  {item.name}
                </h2>

                <p className="mt-1 text-sm text-text-secondary md:text-lg">
                  {item.quantity} × ฿{formatCurrency(item.price)}
                </p>
              </div>

              {/* Item Total */}
              <p className="shrink-0 text-lg font-semibold tabular-nums md:text-2xl">
                ฿{formatCurrency(item.total)}
              </p>
            </article>
          ))}
        </div>
      </section>

      {/* Order Summary */}
      <aside className="flex min-w-0 flex-col rounded-2xl border border-border bg-white p-5 md:p-8">
        <h2 className="text-xl font-bold md:text-2xl">สรุปรายการ</h2>

        <div className="my-6 space-y-5 border-y border-border py-6 text-base md:text-xl">
          <div className="flex items-center justify-between gap-3">
            <span className="text-text-secondary">จำนวนสินค้า</span>

            <span className="font-medium">{totalQuantity} ชิ้น</span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-text-secondary">ยอดรวมสินค้า</span>

            <span className="font-medium tabular-nums">
              ฿{formatCurrency(subtotal)}
            </span>
          </div>

          <div className="flex items-center justify-between gap-3">
            <span className="text-text-secondary">ส่วนลด</span>

            <span className="font-medium tabular-nums text-primary">
              -฿{formatCurrency(discount)}
            </span>
          </div>
        </div>

        {/* Grand Total */}
        <div className="mt-auto rounded-xl bg-primary-light p-5 text-primary md:p-8">
          <p className="text-lg font-medium md:text-2xl">ยอดชำระทั้งหมด</p>

          <p className="mt-3 break-words text-4xl font-bold tabular-nums md:text-5xl 2xl:text-6xl">
            ฿{formatCurrency(total)}
          </p>
        </div>

        <p className="mt-5 text-center text-sm text-text-secondary">
          กรุณาตรวจสอบรายการสินค้าของคุณ
        </p>
      </aside>
    </div>
  );
};

export default CartDisplay;
