import { ensureApiSuccess } from "@/shared/api/ensure-api-success";
import { BASE_API_URL, KEYS_API } from "@/shared/config/api";
import { queryOptions } from "@tanstack/react-query";
import { Cover } from "../model/types";
import { getMediaSource } from "@/shared/utils/get-media-source";

export const coverApi = {
  getCover: () => {
    return queryOptions({
      queryKey: [KEYS_API.COVER],
      queryFn: async ({ signal }): Promise<Cover[]> => {
        const response = await fetch(`${BASE_API_URL}/cover`, {
          method: "GET",
          credentials: "include",
          signal,
        });

        await ensureApiSuccess(response);

        const covers: Cover[] = await response.json();
        const validCovers = await Promise.all(
          covers.map(async (cover: Cover) => {
            if (!cover.url.trim()) return null;
            const image = new Image();
            image.src = getMediaSource(cover.url);

            try {
              await image.decode();
              return cover;
            } catch (error) {
              console.error(
                `Failed to load image for cover ${cover.id}:`,
                error,
              );
              return null;
            }
          }),
        );

        return validCovers.filter((cover): cover is Cover => cover !== null);
      },
    });
  },
};
