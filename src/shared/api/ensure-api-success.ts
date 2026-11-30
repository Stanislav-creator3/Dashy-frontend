interface ApiErrorBody {
  error?: { message?: unknown };
  message?: unknown;
}

const DEFAULT_ERROR_MESSAGE = "Ошибка сервера";

export async function ensureApiSuccess(
  response: Response,
  fallbackMessage = DEFAULT_ERROR_MESSAGE,
): Promise<void> {
  if (response.ok) return;

  const body: ApiErrorBody | null = await response.json().catch(() => ({
    message: DEFAULT_ERROR_MESSAGE,
  }));

  const message = body?.error?.message;
  if (typeof message === "string" && message) {
    throw new Error(message);
  }

  const legacyMessage = Array.isArray(body?.message)
    ? body.message.join(",")
    : body?.message;
  throw new Error(
    typeof legacyMessage === "string" && legacyMessage
      ? legacyMessage
      : fallbackMessage,
  );
}
