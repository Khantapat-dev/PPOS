import httpClient from "../components/axiosClient";

const getCategory = async ({ signal } = {}) => {
  const response = await httpClient.get("/categories", {
    signal,
  });

  return response.data.data;
};

const createCategory = async (body) => {
  const response = await httpClient.post("/categories", body);

  return response.data.data;
};

const updateCategory = async (id, body) => {
  const response = await httpClient.patch(`/categories/${id}`, body);

  return response.data.data;
};

export { getCategory, createCategory, updateCategory };
