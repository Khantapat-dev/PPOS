import { useQuery } from "@tanstack/react-query";
import { getOrder } from "../controllers/orderController";

const useOrders = () => {
  return useQuery({
    queryKey: ["orders"],
    queryFn: getOrder,
  });
};

export { useOrders };