import { getDatabase } from "../mocks/mockDatabase";
import { getUserRole } from "../utils/permissionUtils";

const getLoginAccounts = async () => {
  const database = getDatabase();

  return database.users
    .map((user) => {
      const role = getUserRole(user, database.roles);

      if (!role) return null;

      return {
        id: user.id,
        username: user.username,
        name: user.name,
        roleName: role.name,
        roleCode: role.code,
        description: role.description,
      };
    })
    .filter(Boolean);
};

const getCurrentUser = async (userId) => {
  const database = getDatabase();

  const user = database.users.find(
    (item) => item.id === userId,
  );

  if (!user || !user.isActive) {
    throw new Error(
      "ไม่พบผู้ใช้งานหรือบัญชีถูกปิดใช้งาน",
    );
  }

  const role = getUserRole(user, database.roles);

  if (!role) {
    throw new Error(
      "สิทธิ์ของผู้ใช้งานไม่สามารถใช้งานได้",
    );
  }

  return {
    user,
    role,
  };
};

const login = async (username) => {
  // Future API:
  // const response = await axiosClient.post(
  //   "/auth/login",
  //   { username },
  // );
  // return response.data;

  const database = getDatabase();

  const user = database.users.find(
    (item) =>
      item.username === username &&
      item.isActive,
  );

  if (!user) {
    throw new Error("ไม่พบบัญชีผู้ใช้งาน");
  }

  return getCurrentUser(user.id);
};

export {
  getLoginAccounts,
  getCurrentUser,
  login,
};