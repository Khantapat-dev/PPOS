import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

import {
  login as loginRequest,
  getCurrentUser,
} from "../controllers/authController";

import useAuthStore from "../stores/authStore";

const useAuth = () => {
  const queryClient = useQueryClient();

  const userId = useAuthStore((state) => state.userId);

  const setSession = useAuthStore((state) => state.setSession);

  const clearSession = useAuthStore((state) => state.clearSession);

  const authQuery = useQuery({
    queryKey: ["auth", "me", userId],

    queryFn: () => getCurrentUser(userId),

    enabled: userId !== null,

    retry: false,

    staleTime: 0,

    refetchOnWindowFocus: true,
  });

  const loginMutation = useMutation({
    mutationFn: loginRequest,

    onSuccess: (session) => {
      queryClient.setQueryData(["auth", "me", session.user.id], session);

      setSession(session.user.id);
    },
  });

  const logout = () => {
    clearSession();

    queryClient.clear();

    loginMutation.reset();
  };

  return {
    user: authQuery.data?.user ?? null,

    role: authQuery.data?.role ?? null,

    userId,

    isAuthenticated:
      userId !== null && authQuery.isSuccess && !authQuery.isError,

    isLoading: userId !== null && authQuery.isPending,

    isSessionError: userId !== null && authQuery.isError,

    login: loginMutation.mutateAsync,

    logout,

    isLoggingIn: loginMutation.isPending,

    loginError: loginMutation.error,
  };
};

export default useAuth;
