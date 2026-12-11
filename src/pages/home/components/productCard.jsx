import { Package } from "lucide-react";
import { useState } from "react";

const ProductCard = ({ product, onClick, canAddToCart = true }) => {
  const [imageError, setImageError] = useState(false);

  const isOutOfStock = product.stock <= 0;

  const Card = canAddToCart ? "button" : "article";

  const cardProps = canAddToCart
    ? {
        type: "button",
        disabled: isOutOfStock,
        onClick: () => onClick?.(product),
      }
    : {};

  return (
    <Card
      {...cardProps}
      className={`group relative grid min-w-0 grid-cols-1 gap-2 rounded-lg border border-transparent bg-white p-3 text-left shadow-sm transition-all lg:min-h-40 lg:grid-cols-[1fr_auto] lg:grid-rows-[1fr_auto] lg:p-4 ${
        canAddToCart
          ? "cursor-pointer hover:border-primary hover:shadow-md active:scale-[0.98] disabled:opacity-50"
          : "cursor-default"
      }`}
    >
      {/* Product Image */}
      <div className="flex aspect-square items-center justify-center lg:col-start-2 lg:row-start-2 lg:size-20">
        {!imageError && product.image ? (
          <img
            src={product.image}
            alt={product.name}
            loading="lazy"
            onError={() => setImageError(true)}
            className="h-full w-full object-contain transition-transform group-hover:scale-105"
          />
        ) : (
          <div className="flex h-full w-full items-center justify-center rounded-lg bg-background text-gray-300">
            <Package size={32} strokeWidth={1.5} />
          </div>
        )}
      </div>

      {/* Product Information */}
      <div className="min-w-0 lg:col-span-2 lg:row-start-1">
        <h3 className="line-clamp-2 text-sm font-semibold lg:text-base">
          {product.name}
        </h3>

        <p className="mt-1 line-clamp-2 text-xs text-text-secondary lg:text-sm">
          {product.description}
        </p>
      </div>

      {/* Price */}
      <p className="self-end break-words text-lg font-semibold text-primary lg:col-start-1 lg:row-start-2 lg:text-xl">
        {product.price.toLocaleString("th-TH")} ฿
      </p>

      {/* Out of Stock */}
      {isOutOfStock && (
        <span className="absolute right-2 top-2 rounded bg-red-50 px-2 py-1 text-xs text-danger">
          สินค้าหมด
        </span>
      )}
    </Card>
  );
};

export default ProductCard;
