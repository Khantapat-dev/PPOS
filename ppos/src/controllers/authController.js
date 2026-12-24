import httpClient from "../components/axiosClient";

const bearer = (token) => ({
  headers: {
    Authorization: `Bearer ${token}`,
  },
});

const loginMerchant = async (body) => {
  const response = await httpClient.post("/auth/merchant/login", body);

  return response.data.data;
};

const loginUser = async (body, merchantToken) => {
  const response = await httpClient.post(
    "/auth/user/login",
    body,
    bearer(merchantToken),
  );

  return response.data.data;
};

const getCurrentMerchant = async (merchantToken) => {
  const response = await httpClient.get(
    "/auth/merchant/me",
    bearer(merchantToken),
  );

  return response.data.data;
};

const getUserSession = async (userToken) => {
  const response = await httpClient.get("/auth/me", bearer(userToken));

  return response.data.data;
};

const logoutUser = async (userToken) => {
  await httpClient.post("/auth/logout", {}, bearer(userToken));
};

const logoutMerchant = async (merchantToken) => {
  await httpClient.post("/auth/merchant/logout", {}, bearer(merchantToken));
};

export {
  loginMerchant,
  loginUser,
  getCurrentMerchant,
  getUserSession,
  logoutUser,
  logoutMerchant,
};
