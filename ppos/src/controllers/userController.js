import httpClient from "../components/axiosClient";

const getUsers = async ({ signal } = {}) => {
  const users = [];
  const limit = 100;
  let offset = 0;

  while (true) {
    const response = await httpClient.get("/users", {
      params: { limit, offset },
      signal,
    });

    const data = response.data.data;

    users.push(...data);

    if (data.length < limit) break;

    offset += limit;
  }

  return users;
};

const createUser = async (body) => {
  const response = await httpClient.post("/users", body);

  return response.data.data;
};

const updateUser = async (id, body) => {
  const response = await httpClient.patch(`/users/${id}`, body);

  return response.data.data;
};

const updateUserStatus = async (id, isActive) => {
  return updateUser(id, { isActive });
};

export { getUsers, createUser, updateUser, updateUserStatus };
