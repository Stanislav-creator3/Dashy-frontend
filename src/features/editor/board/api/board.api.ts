import { ensureApiSuccess } from "@/shared/api/ensure-api-success";
import { BASE_API_URL } from "@/shared/config/api";
import { IBlockCreate } from "../../model/block.types";

export const boardApi = {
  createColumn: async ({ id, data }: { id: string; data: IBlockCreate }) => {
    const response = await fetch(`${BASE_API_URL}/blocks/${id}`, {
      method: "POST",
      credentials: "include",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    await ensureApiSuccess(response);
    return await response.json();
  },
};
