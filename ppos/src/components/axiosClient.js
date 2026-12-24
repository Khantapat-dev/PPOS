import axios from "axios";

import useAuthStore from "../stores/authStore";
import useCartStore from "../stores/cartStore";
import useCustomerDisplayStore from "../stores/customerDisplayStore";

import queryClient from "../config/queryClient";

const httpClient = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL,
  timeout: 10000,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
httpClient.interceptors.request.use(
  (config) => {
    const url = config.url ?? "";

    const isAuthRequest = url.startsWith("/auth/");

    const isBusinessRequest =
      url.startsWith("/") &&
      !url.startsWith("//") &&
      !isAuthRequest &&
      url !== "/health" &&
      config.baseURL === httpClient.defaults.baseURL;

    const { userSession } = useAuthStore.getState();

    if (
      isBusinessRequest &&
      userSession?.token &&
      !config.headers.has("Authorization")
    ) {
      config.headers.set("Authorization", `Bearer ${userSession.token}`);

      config.pposUserSessionId = userSession.id;
    }

    return config;
  },
  undefined,
  {
    synchronous: true,
  },
);

// Response Interceptor
httpClient.interceptors.response.use(
  (response) => response,

  (error) => {
    const status = error.response?.status;
    const requestSessionId = error.config?.pposUserSessionId;

    const authStore = useAuthStore.getState();

    // Clear only the user session that made this request
    if (
      status === 401 &&
      requestSessionId &&
      authStore.userSession?.id === requestSessionId
    ) {
      authStore.clearUserSession();

      useCartStore.getState().clearCart();

      useCustomerDisplayStore.getState().resetDisplay();

      queryClient.removeQueries({
        predicate: (query) => query.queryKey[0] !== "auth",
      });

      queryClient.invalidateQueries({
        queryKey: ["auth", "merchant"],
      });
    }

    const message =
      error.response?.data?.message ||
      (error.response
        ? "เกิดข้อผิดพลาดในการเรียก API"
        : "ไม่สามารถเชื่อมต่อเซิร์ฟเวอร์ได้");

    const apiError = new Error(message);

    apiError.status = status;
    apiError.details = error.response?.data?.errors;

    return Promise.reject(apiError);
  },
);

export default httpClient;
