import { useQuery } from "@tanstack/react-query";

import useAuthStore from "../stores/authStore";

import { getSalesReport } from "../controllers/orderController";

const useSalesReport = (filters) => {
  const sessionId = useAuthStore((state) => state.userSession?.id);

  return useQuery({
    queryKey: ["reports", "sales", sessionId, filters],

    queryFn: () => getSalesReport(filters),

    enabled: Boolean(sessionId),
  });
};

export { useSalesReport };
