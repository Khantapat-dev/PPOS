import { useQuery } from "@tanstack/react-query";

import {
  getSalesReport,
} from "../controllers/orderController";

import {
  getBestSellingProduct,
} from "../controllers/productController";
const useSalesReport = (filters) => {
  return useQuery({
    queryKey: ["reports", "sales", filters],
    queryFn: () => getSalesReport(filters),
  });
};

const useBestSellingProducts = (filters) => {
  return useQuery({
    queryKey: ["reports", "best-selling", filters],
    queryFn: () => getBestSellingProduct(filters),
  });
};

export {
  useSalesReport,
  useBestSellingProducts,
};