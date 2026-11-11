type ApiRequestOptions = Omit<RequestInit, "body" | "credentials" | "cache"> & {
  body?: unknown;
};

export class ApiError extends Error {
  readonly status: number;
  readonly data: unknown;

  constructor(status: number, data: unknown) {
    super("Unable to complete the request.");
    this.name = "ApiError";
    this.status = status;
    this.data = data;
  }
}

async function readResponse<T>(response: Response): Promise<T> {
  if (response.status === 204) {
    return undefined as T;
  }

  const isJson = response.headers
    .get("content-type")
    ?.includes("application/json");

  const data: unknown = isJson ? await response.json() : null;

  if (!response.ok) {
    throw new ApiError(response.status, data);
  }

  if (!isJson) {
    throw new Error("The server returned an unexpected response.");
  }

  return data as T;
}

export async function apiFetch<T>(
  path: string,
  options: ApiRequestOptions = {},
): Promise<T> {
  if (!path.startsWith("/api/")) {
    throw new Error("API paths must start with /api/.");
  }

  const { body, ...requestOptions } = options;
  const method = (requestOptions.method ?? "GET").toUpperCase();
  const headers = new Headers(requestOptions.headers);

  headers.set("Accept", "application/json");

  if (body !== undefined) {
    headers.set("Content-Type", "application/json");
  }

  if (!["GET", "HEAD", "OPTIONS", "TRACE"].includes(method)) {
    const csrfResponse = await fetch("/api/auth/csrf/", {
      headers: {
        Accept: "application/json",
      },
      credentials: "same-origin",
      cache: "no-store",
      signal: requestOptions.signal,
    });

    const csrf = await readResponse<{ csrfToken: string }>(csrfResponse);

    headers.set("X-CSRFToken", csrf.csrfToken);
  }

  const response = await fetch(path, {
    ...requestOptions,
    method,
    headers,
    credentials: "same-origin",
    cache: "no-store",
    body: body === undefined ? undefined : JSON.stringify(body),
  });

  return readResponse<T>(response);
}
