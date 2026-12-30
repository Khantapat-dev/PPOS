import { useMemo, useRef, useState } from "react";
import { Plus } from "lucide-react";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useSettings } from "../../hooks/useSettings";

import { useProducts } from "../../hooks/useProducts";

import { useCategories } from "../../hooks/useCategories";

import {
  createProduct,
  updateProduct,
  adjustStock,
} from "../../controllers/productController";
import { uploadProductImage } from "../../controllers/uploadController";

import { getStockStatus } from "../../utils/stockUtils";

import StockSummary from "./components/stockSummary";
import StockFilter from "./components/stockFilter";
import ProductTable from "./components/productTable";
import ProductModal from "./components/productModal";
import AdjustStockModal from "./components/adjustStockModal";
import CategoryPanel from "./components/categoryPanel";
import usePermission from "../../hooks/usePermission";
import { PERMISSIONS } from "../../config/permission";
import { showConfirm } from "../../utils/alertUtils";

import useAuthStore from "../../stores/authStore";

const tabs = [
  { key: "products", label: "สินค้าทั้งหมด" },
  { key: "categories", label: "หมวดหมู่" },
];

const EMPTY_ARRAY = [];

const StockPage = () => {
  const { hasPermission } = usePermission();

  const canCreate = hasPermission(PERMISSIONS.STOCK_CREATE);

  const canEdit = hasPermission(PERMISSIONS.STOCK_UPDATE);

  const canAdjust = hasPermission(PERMISSIONS.STOCK_ADJUST);

  const canToggle = hasPermission(PERMISSIONS.STOCK_TOGGLE);

  const canViewCategories = hasPermission(PERMISSIONS.CATEGORIES_VIEW);
  const canCreateCategory =
    canViewCategories && hasPermission(PERMISSIONS.CATEGORIES_CREATE);
  const settingsQuery = useSettings();

  const visibleTabs = tabs.filter(
    (tab) => tab.key !== "categories" || canViewCategories,
  );

  const lowStockThreshold =
    settingsQuery.data?.inventory?.lowStockThreshold ?? 5;
  const queryClient = useQueryClient();

  const [activeTab, setActiveTab] = useState("products");

  const currentTab =
    activeTab === "categories" && !canViewCategories ? "products" : activeTab;

  const [filters, setFilters] = useState({
    search: "",
    categoryId: "all",
    status: "all",
  });

  const [productModal, setProductModal] = useState(null);

  const [adjustTarget, setAdjustTarget] = useState(null);

  // Queries
  const productQuery = useProducts({
    includeInactive: true,
  });

  const categoryQuery = useCategories();

  const products = productQuery.data ?? EMPTY_ARRAY;
  const categories = categoryQuery.data ?? EMPTY_ARRAY;

  // Refresh data
  const invalidateStock = () => {
    return queryClient.invalidateQueries({
      queryKey: ["products"],
    });
  };

  const uploadCacheRef = useRef(new WeakMap());
  // Create / Update Product
  const productMutation = useMutation({
    mutationFn: async ({ id, body, imageFile, sessionId }) => {
      const checkSession = () => {
        if (
          !sessionId ||
          useAuthStore.getState().userSession?.id !== sessionId
        ) {
          throw new Error("Session เปลี่ยนแปลง กรุณาเข้าสู่ระบบใหม่");
        }
      };

      checkSession();

      const payload = {
        ...body,
      };

      if (imageFile) {
        let cached = uploadCacheRef.current.get(imageFile);

        if (cached?.sessionId !== sessionId) {
          const image = await uploadProductImage(imageFile);

          checkSession();

          cached = {
            sessionId,
            image,
          };

          uploadCacheRef.current.set(imageFile, cached);
        }

        payload.image = cached.image;
      }

      checkSession();

      return id == null ? createProduct(payload) : updateProduct(id, payload);
    },

    onSuccess: (_, { sessionId }) => {
      if (useAuthStore.getState().userSession?.id !== sessionId) {
        return;
      }

      setProductModal(null);

      invalidateStock();
    },
  });

  // Adjust Stock
  const stockMutation = useMutation({
    mutationFn: adjustStock,

    onSuccess: () => {
      setAdjustTarget(null);
      invalidateStock();
    },
  });

  // Enable / Disable Product
  const statusMutation = useMutation({
    mutationFn: (product) =>
      updateProduct(product.id, {
        isActive: !product.isActive,
      }),

    onSuccess: invalidateStock,
  });

  // Filter Products
  const filteredProducts = useMemo(() => {
    const keyword = filters.search.trim().toLowerCase();

    return products.filter((product) => {
      const matchesSearch = [
        product.name,
        product.description,
        product.sku,
        product.barcode,
      ].some((value) =>
        String(value ?? "")
          .toLowerCase()
          .includes(keyword),
      );

      const matchesCategory =
        filters.categoryId === "all" ||
        String(product.categoryId) === filters.categoryId;

      const status = product.isActive
        ? getStockStatus(product.stock, lowStockThreshold)
        : "INACTIVE";

      const matchesStatus =
        filters.status === "all" || status === filters.status;

      return matchesSearch && matchesCategory && matchesStatus;
    });
  }, [products, filters, lowStockThreshold]);

  // Handlers
  const handleCreate = () => {
    if (!canCreate) return;

    productMutation.reset();

    setProductModal({
      product: null,
    });
  };

  const handleEdit = (product) => {
    if (!canEdit) return;

    productMutation.reset();

    setProductModal({
      product,
    });
  };

  const handleAdjust = (product) => {
    if (!canAdjust) return;

    stockMutation.reset();

    setAdjustTarget(product);
  };

  const handleToggleActive = async (product) => {
    if (!canToggle || statusMutation.isPending) {
      return;
    }

    const confirmed = await showConfirm(
      product.isActive
        ? `ต้องการปิดการขาย ${product.name} หรือไม่?`
        : `ต้องการเปิดการขาย ${product.name} หรือไม่?`,

      product.isActive ? "ปิดการขาย" : "เปิดการขาย",
    );

    if (confirmed) {
      statusMutation.mutate(product);
    }
  };

  const isLoading =
    productQuery.isLoading ||
    categoryQuery.isLoading ||
    settingsQuery.isLoading;

  const isError =
    productQuery.isError || categoryQuery.isError || settingsQuery.isError;

  const canOpenProductModal =
    productModal != null && (productModal.product ? canEdit : canCreate);

  return (
    <div className="h-full min-w-0 overflow-y-auto p-3 md:p-5">
      <div className="mx-auto max-w-[1600px] space-y-3 md:space-y-5">
        {/* Header */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl font-semibold md:text-2xl">จัดการสินค้า</h1>

            <p className="mt-1 text-sm text-text-secondary">
              จัดการสินค้าและจำนวนคงเหลือ
            </p>
          </div>

          {currentTab === "products" && canCreate && (
            <button
              onClick={handleCreate}
              disabled={isLoading || isError}
              className="flex h-11 w-full shrink-0 items-center justify-center gap-2 rounded-lg bg-primary px-4 text-sm font-medium text-white hover:bg-primary-hover disabled:opacity-50 sm:w-auto md:px-5"
            >
              <Plus size={20} />
              เพิ่มสินค้า
            </button>
          )}
        </div>

        {/* Tabs */}
        <div className="flex gap-4 overflow-x-auto border-b border-border md:gap-6">
          {visibleTabs.map((tab) => (
            <button
              key={tab.key}
              onClick={() => setActiveTab(tab.key)}
              className={`border-b-2 px-1 pb-3 text-sm font-medium ${
                currentTab === tab.key
                  ? "border-primary text-primary"
                  : "border-transparent text-text-secondary"
              }`}
            >
              {tab.label}
            </button>
          ))}
        </div>

        {statusMutation.isError && (
          <p className="rounded-lg bg-red-50 p-3 text-sm text-danger">
            {statusMutation.error.message}
          </p>
        )}

        {/* Content */}
        {isLoading ? (
          <div className="py-20 text-center text-text-secondary">
            กำลังโหลดข้อมูล...
          </div>
        ) : isError ? (
          <div className="space-y-3 py-20 text-center">
            <p className="text-danger">ไม่สามารถโหลดข้อมูลได้</p>

            <button
              onClick={() => {
                productQuery.refetch();
                categoryQuery.refetch();
                settingsQuery.refetch();
              }}
              className="rounded-lg bg-primary px-5 py-2 text-white"
            >
              ลองใหม่
            </button>
          </div>
        ) : (
          <>
            {currentTab === "products" && (
              <>
                <StockSummary
                  products={products}
                  lowStockThreshold={lowStockThreshold}
                />

                <StockFilter
                  filters={filters}
                  categories={categories}
                  onChange={setFilters}
                />

                <p className="text-sm text-text-secondary">
                  ทั้งหมด {filteredProducts.length} สินค้า
                </p>

                <ProductTable
                  products={filteredProducts}
                  categories={categories}
                  onEdit={handleEdit}
                  onAdjust={handleAdjust}
                  onToggleActive={handleToggleActive}
                  isPending={statusMutation.isPending}
                  lowStockThreshold={lowStockThreshold}
                  canEdit={canEdit}
                  canAdjust={canAdjust}
                  canToggle={canToggle}
                />
              </>
            )}

            {currentTab === "categories" && canViewCategories && (
              <CategoryPanel categories={categories} products={products} />
            )}
          </>
        )}
      </div>

      {/* Product Modal */}
      {canOpenProductModal && (
        <ProductModal
          product={productModal.product}
          categories={categories}
          isPending={productMutation.isPending}
          error={productMutation.error}
          onClose={() => setProductModal(null)}
          onSubmit={(body, imageFile) => {
            if (!canOpenProductModal || productMutation.isPending) {
              return;
            }

            const sessionId = useAuthStore.getState().userSession?.id;

            if (!sessionId) return;

            productMutation.mutate({
              id: productModal.product?.id,
              body,
              imageFile,
              sessionId,
            });
          }}
          canToggle={canToggle}
          canCreateCategory={canCreateCategory}
        />
      )}

      {/* Stock Modal */}
      {adjustTarget && canAdjust && (
        <AdjustStockModal
          product={adjustTarget}
          isPending={stockMutation.isPending}
          error={stockMutation.error}
          onClose={() => setAdjustTarget(null)}
          onSubmit={(body) => {
            if (!canAdjust || stockMutation.isPending) {
              return;
            }

            stockMutation.mutate(body);
          }}
        />
      )}
    </div>
  );
};

export default StockPage;
