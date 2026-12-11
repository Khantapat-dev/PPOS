import { ShoppingBag } from "lucide-react";

const IdleDisplay = () => {
  return (
    <div className="flex min-h-full flex-col items-center justify-center gap-8 p-6 text-center">

      {/* Icon */}
      <div className="flex size-28 items-center justify-center rounded-full bg-primary-light text-primary md:size-40">
        <ShoppingBag
          strokeWidth={1.5}
          className="size-14 md:size-20"
        />
      </div>

      {/* Welcome Message */}
      <div className="space-y-3">
        <h1 className="text-4xl font-bold md:text-6xl">
          ยินดีต้อนรับ
        </h1>

        <p className="text-xl text-text-secondary md:text-3xl">
          Welcome to PPOS Store
        </p>
      </div>

      {/* Waiting Status */}
      <div className="flex items-center gap-3 rounded-full border border-border bg-white px-6 py-3">
        <span className="size-2.5 animate-pulse rounded-full bg-primary" />

        <p className="text-sm text-text-secondary md:text-base">
          รอรายการสินค้า
        </p>
      </div>
    </div>
  );
};

export default IdleDisplay;