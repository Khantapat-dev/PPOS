import { useQuery } from "@tanstack/react-query";

import { getOrder } from "../controllers/orderController";
import useAuthStore from "../stores/authStore";

const useOrders = (filters = {}) => {
  const sessionId = useAuthStore((state) => state.userSession?.id);

  return useQuery({
    queryKey: ["orders", sessionId, filters],

    queryFn: ({ signal }) => getOrder(filters, { signal }),

    enabled: Boolean(sessionId),
  });
};

export { useOrders };
