import httpClient from "../components/axiosClient";

const registerMerchant = async (body) => {
  try {
    const response = await httpClient.post("/auth/merchant/register", body);

    return response.data.data;
  } catch (error) {
    if (error.response?.status === 409) {
      throw new Error("รหัสร้านค้านี้ถูกใช้งานแล้ว", {
        cause: error,
      });
    }

    throw new Error(
      error.response?.data?.message ||
        error.message ||
        "ไม่สามารถสมัครร้านค้าได้",
      {
        cause: error,
      },
    );
  }
};

export { registerMerchant };
