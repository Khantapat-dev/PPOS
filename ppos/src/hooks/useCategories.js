import { useQuery } from "@tanstack/react-query";

import { getCategory } from "../controllers/categoryController";
import useAuthStore from "../stores/authStore";

const useCategories = () => {
  const sessionId = useAuthStore((state) => state.userSession?.id);

  return useQuery({
    queryKey: ["categories", sessionId],
    queryFn: getCategory,
    enabled: Boolean(sessionId),
  });
};

export { useCategories };
