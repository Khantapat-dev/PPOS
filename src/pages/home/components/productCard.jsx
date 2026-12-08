import { Package } from "lucide-react";
import { useState } from "react";

const ProductCard = ({ product, onClick }) => {
  const [imageError, setImageError] = useState(false);

  const isOutOfStock = product.stock <= 0;

  return (
    <button
      type="button"
      disabled={isOutOfStock}
      onClick={() => onClick?.(product)}
      className="group relative flex min-h-40 flex-col rounded-lg border border-transparent bg-white p-4 text-left shadow-sm transition-all hover:border-primary hover:shadow-md active:scale-[0.98] disabled:opacity-50"
    >
      {/* Product Information */}
      <div>
        <h3 className="font-semibold">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-2 text-sm text-text-secondary">
          {product.description}
        </p>
      </div>

      {/* Price and Image */}
      <div className="mt-auto flex items-end justify-between gap-2 pt-3">
        <p className="text-xl font-semibold text-primary">
          {product.price.toLocaleString("th-TH")} ฿
        </p>

        {!imageError && product.image ? (
          <img
            src={product.image}
            alt={product.name}
            onError={() => setImageError(true)}
            className="size-20 object-contain transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex size-20 items-center justify-center rounded-lg bg-background text-gray-300">
            <Package size={32} strokeWidth={1.5} />
          </div>
        )}
      </div>

      {isOutOfStock && (
        <span className="absolute right-2 top-2 rounded bg-red-50 px-2 py-1 text-xs text-danger">
          สินค้าหมด
        </span>
      )}
    </button>
  );
};

export default ProductCard;