import { useQuery } from "@tanstack/react-query";

import useAuthStore from "../stores/authStore";

import { getRoles } from "../controllers/roleController";

export const useRoles = ({ enabled = true } = {}) => {
  const sessionId = useAuthStore((state) => state.userSession?.id);

  return useQuery({
    queryKey: ["roles", sessionId],
    queryFn: ({ signal }) => getRoles({ signal }),
    enabled: Boolean(sessionId) && enabled,
  });
};
