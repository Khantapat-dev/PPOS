import { PackageSearch } from "lucide-react";
import ProductCard from "./productCard";

const ProductGrid = ({
  products = [],
  onProductClick,
  canAddToCart = true,
}) => {
  if (products.length === 0) {
    return (
      <div className="flex min-h-64 flex-col items-center justify-center gap-3 text-text-secondary">
        <PackageSearch size={48} strokeWidth={1.3} />
        <p>ไม่พบรายการสินค้า</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-2 gap-2 sm:gap-3 md:grid-cols-3 lg:grid-cols-2 lg:gap-4 2xl:grid-cols-3">
      {products.map((product) => (
        <ProductCard
          key={product.id}
          product={product}
          onClick={onProductClick}
          canAddToCart={canAddToCart}
        />
      ))}
    </div>
  );
};

export default ProductGrid;
