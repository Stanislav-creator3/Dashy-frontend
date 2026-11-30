import { ensureApiSuccess } from "@/shared/api/ensure-api-success";
import { BASE_API_URL } from "@/shared/config/api";

export const filesApi = {
  uploadImage: async ({
    file,
    pageId,
  }: {
    file: File;
    pageId: string;
  }): Promise<{ fileName: string }> => {
    const formData = new FormData();
    formData.append("file", file);

    const response = await fetch(`${BASE_API_URL}/files/upload/${pageId}`, {
      method: "POST",
      credentials: "include",
      body: formData,
    });
    await ensureApiSuccess(response);
    return await response.json();
  },
  remove: async (fileName: string): Promise<boolean> => {
    const query = new URLSearchParams({ fileName });
    const response = await fetch(`${BASE_API_URL}/files?${query}`, {
      method: "DELETE",
      credentials: "include",
    });
    await ensureApiSuccess(response);
    return await response.json();
  },
};
