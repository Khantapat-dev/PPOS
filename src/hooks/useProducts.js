import { useQuery } from "@tanstack/react-query";

import {
  getProduct,
} from "../controllers/productController";

const useProducts = (filters = {}) => {
  return useQuery({
    queryKey: ["products", filters],

    queryFn: () => getProduct(filters),
  });
};

export { useProducts };