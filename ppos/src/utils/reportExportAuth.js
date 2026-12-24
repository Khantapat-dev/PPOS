import useAuthStore from "../stores/authStore";

import queryClient from "../config/queryClient";

import { PERMISSIONS } from "../config/permission";

import { hasAllPermissions } from "./permissionUtils";

const assertReportExport = (sessionId) => {
  const currentSession = useAuthStore.getState().userSession;

  if (!sessionId || currentSession?.id !== sessionId) {
    throw new Error("Session มีการเปลี่ยนแปลง");
  }

  const auth = queryClient.getQueryData(["auth", "user", sessionId]);

  const role = auth?.user?.role;

  const allowed = hasAllPermissions(role, [
    PERMISSIONS.REPORTS_VIEW,
    PERMISSIONS.REPORTS_EXPORT,
  ]);

  if (!allowed) {
    throw new Error("ไม่มีสิทธิ์ส่งออกรายงาน");
  }
};

export { assertReportExport };
