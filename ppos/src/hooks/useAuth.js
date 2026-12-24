import { useQuery, useQueryClient } from "@tanstack/react-query";

import {
  loginMerchant as loginMerchantRequest,
  loginUser as loginUserRequest,
  getCurrentMerchant,
  getUserSession,
  logoutUser as logoutUserRequest,
  logoutMerchant as logoutMerchantRequest,
} from "../controllers/authController";

import useAuthStore from "../stores/authStore";
import useCartStore from "../stores/cartStore";
import useCustomerDisplayStore from "../stores/customerDisplayStore";

const useAuth = () => {
  const queryClient = useQueryClient();

  const merchantSession = useAuthStore((state) => state.merchantSession);

  const userSession = useAuthStore((state) => state.userSession);

  // Clear data when switching merchant or operator
  const clearWorkspace = () => {
    useCartStore.getState().clearCart();
    useCustomerDisplayStore.getState().resetDisplay();

    queryClient.removeQueries({
      predicate: (query) => query.queryKey[0] !== "auth",
    });
  };

  // Validate Merchant Session
  const merchantQuery = useQuery({
    queryKey: ["auth", "merchant", merchantSession?.id],

    queryFn: async () => {
      try {
        return await getCurrentMerchant(merchantSession.token);
      } catch (error) {
        const store = useAuthStore.getState();

        if (
          error.status === 401 &&
          store.merchantSession?.id === merchantSession.id
        ) {
          store.clearMerchantSession();
          clearWorkspace();
        }

        throw error;
      }
    },

    enabled: Boolean(merchantSession),

    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
  });

  // Validate User Session
  const userQuery = useQuery({
    queryKey: ["auth", "user", userSession?.id],

    queryFn: async () => {
      try {
        return await getUserSession(userSession.token);
      } catch (error) {
        const store = useAuthStore.getState();

        if (error.status === 401 && store.userSession?.id === userSession.id) {
          store.clearUserSession();
          clearWorkspace();

          queryClient.invalidateQueries({
            queryKey: ["auth", "merchant"],
          });
        }

        throw error;
      }
    },

    enabled: Boolean(merchantSession && userSession) && merchantQuery.isSuccess,

    retry: false,
    staleTime: 30_000,
    refetchOnWindowFocus: true,
    refetchInterval: 60_000,
  });

  // Merchant Login
  const loginMerchant = async (body) => {
    const data = await loginMerchantRequest(body);

    clearWorkspace();

    useAuthStore.getState().setMerchantSession(data);

    return data.merchant;
  };

  // User Login
  const loginUser = async (body) => {
    const session = useAuthStore.getState().merchantSession;

    if (!session) {
      throw new Error("กรุณาเข้าสู่ระบบร้านค้าก่อน");
    }

    try {
      const data = await loginUserRequest(body, session.token);

      if (useAuthStore.getState().merchantSession?.id !== session.id) {
        throw new Error("Merchant Session เปลี่ยนแปลง");
      }

      clearWorkspace();

      useAuthStore.getState().setUserSession(data);

      return data.user;
    } catch (error) {
      if (error.status === 401) {
        await queryClient.invalidateQueries({
          queryKey: ["auth", "merchant", session.id],
        });
      }

      throw error;
    }
  };

  // Logout User only
  const logout = async () => {
    const session = useAuthStore.getState().userSession;

    if (!session) return;

    try {
      await logoutUserRequest(session.token);
    } catch (error) {
      if (error.status !== 401) throw error;
    }

    if (useAuthStore.getState().userSession?.id === session.id) {
      useAuthStore.getState().clearUserSession();
      clearWorkspace();
    }
  };

  // Logout Merchant and User
  const logoutMerchant = async () => {
    const session = useAuthStore.getState().merchantSession;

    if (!session) return;

    try {
      await logoutMerchantRequest(session.token);
    } catch (error) {
      if (error.status !== 401) throw error;
    }

    if (useAuthStore.getState().merchantSession?.id === session.id) {
      useAuthStore.getState().clearMerchantSession();
      clearWorkspace();
    }
  };

  // Session Information
  const merchant = merchantQuery.data?.merchant ?? null;
  const currentUser = userQuery.data?.user ?? null;

  const user = currentUser
    ? {
        ...currentUser,
        name: currentUser.displayName,
      }
    : null;

  const role = currentUser?.role
    ? {
        ...currentUser.role,
        isActive: true,
      }
    : null;

  const isMerchantAuthenticated =
    Boolean(merchantSession) && merchantQuery.isSuccess;

  const isAuthenticated =
    isMerchantAuthenticated && Boolean(userSession) && userQuery.isSuccess;

  const isLoading =
    Boolean(merchantSession && merchantQuery.isPending) ||
    Boolean(isMerchantAuthenticated && userSession && userQuery.isPending);

  const isSessionError =
    Boolean(merchantSession && merchantQuery.isError) ||
    Boolean(isMerchantAuthenticated && userSession && userQuery.isError);

  const retrySession = () => {
    if (merchantQuery.isError) {
      return merchantQuery.refetch();
    }

    if (userSession) {
      return userQuery.refetch();
    }
  };

  return {
    merchant,
    user,
    role,
    userId: user?.id ?? null,

    isMerchantAuthenticated,
    isAuthenticated,
    isLoading,
    isSessionError,

    loginMerchant,
    loginUser,
    logout,
    logoutMerchant,
    retrySession,
  };
};

export default useAuth;
