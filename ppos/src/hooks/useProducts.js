import { useQuery } from "@tanstack/react-query";

import { getProduct } from "../controllers/productController";
import useAuthStore from "../stores/authStore";

const useProducts = (filters = {}) => {
  const sessionId = useAuthStore((state) => state.userSession?.id);

  return useQuery({
    queryKey: ["products", sessionId, filters],

    queryFn: ({ signal }) => getProduct(filters, { signal }),

    enabled: Boolean(sessionId),
  });
};

export { useProducts };
