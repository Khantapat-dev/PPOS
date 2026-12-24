import { useQuery } from "@tanstack/react-query";

import { getSettings } from "../controllers/configController";
import useAuthStore from "../stores/authStore";

const useSettings = () => {
  const sessionId = useAuthStore((state) => state.userSession?.id);

  return useQuery({
    queryKey: ["settings", sessionId],
    queryFn: getSettings,
    enabled: Boolean(sessionId),
  });
};

export { useSettings };
