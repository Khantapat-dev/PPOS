import httpClient from "../components/axiosClient";

const getRoles = async ({ signal } = {}) => {
  const response = await httpClient.get("/roles", {
    signal,
  });

  return response.data.data;
};

const getPermissions = async ({ signal } = {}) => {
  const response = await httpClient.get("/permissions", {
    signal,
  });

  return response.data.data;
};

const createRole = async (body) => {
  const response = await httpClient.post("/roles", body);

  return response.data.data;
};

const updateRole = async (id, body) => {
  const response = await httpClient.patch(`/roles/${id}`, body);

  return response.data.data;
};

export { getRoles, getPermissions, createRole, updateRole };
