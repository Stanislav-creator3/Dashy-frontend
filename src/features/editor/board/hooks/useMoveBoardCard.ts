import { databaseApi } from "@/entities/database/api/database.api";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";

export function useMoveBoardCard(projectId: string, databaseId: string) {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: (data: { rowId: string; optionId: string; position: number }) =>
      databaseApi.moveBoardRow({
        projectId,
        databaseId,
        rowId: data.rowId,
        data: { optionId: data.optionId, position: data.position },
      }),
    onError: (error) => {
      toast.error(error.message, { position: "bottom-right" });
    },
    onSettled: () =>
      queryClient.invalidateQueries(
        databaseApi.getById({ id: databaseId, projectId }),
      ),
  });
}
