import { ensureApiSuccess } from "@/shared/api/ensure-api-success";
import { BASE_API_URL } from "@/shared/config/api";

interface ILogin {
  email: string;
  password: string;
}

export const loginApi = {
  login: async (body: ILogin) => {
    const response = await fetch(`${BASE_API_URL}/session/login`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      credentials: "include",
      body: JSON.stringify(body),
    });

    await ensureApiSuccess(response);

    return response.json();
  },
};
