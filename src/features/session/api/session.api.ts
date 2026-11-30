import { ensureApiSuccess } from "@/shared/api/ensure-api-success";
import { BASE_API_URL } from "@/shared/config/api";

export const sessionApi = {
  logout: async () => {
    const response = await fetch(`${BASE_API_URL}/session/logout`, {
      method: "POST",
      credentials: "include",
    });
    await ensureApiSuccess(response);
    return response.json();
  },
};
