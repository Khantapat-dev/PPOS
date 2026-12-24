import { useQuery } from "@tanstack/react-query";

import useAuthStore from "../stores/authStore";

import { getUsers } from "../controllers/userController";

export const useUsers = () => {
  const sessionId = useAuthStore((state) => state.userSession?.id);

  return useQuery({
    queryKey: ["users", sessionId],
    queryFn: ({ signal }) => getUsers({ signal }),
    enabled: Boolean(sessionId),
  });
};
