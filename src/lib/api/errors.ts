import type { ApiErrorEnvelope, ApiErrorToast } from "./types";

export const API_ERROR_CODES = {
  network: "NETWORK_ERROR",
  invalidResponse: "INVALID_RESPONSE",
  missingBaseUrl: "MISSING_API_BASE_URL",
  unauthorized: "UNAUTHORIZED",
  refreshFailed: "REFRESH_FAILED",
} as const;

export class ApiClientError extends Error {
  readonly code: string;
  readonly status: number;
  readonly data: unknown;
  readonly isNetworkError: boolean;

  constructor({
    message,
    code,
    status,
    data = null,
    cause,
    isNetworkError = false,
  }: {
    message: string;
    code: string;
    status: number;
    data?: unknown;
    cause?: unknown;
    isNetworkError?: boolean;
  }) {
    super(message, { cause });
    this.name = "ApiClientError";
    this.code = code;
    this.status = status;
    this.data = data;
    this.isNetworkError = isNetworkError;
  }

  get isUnauthorized() {
    return this.status === 401;
  }

  get isRetryable() {
    return this.isNetworkError || this.status === 408 || this.status >= 500;
  }

  toToast(): ApiErrorToast {
    if (this.isUnauthorized) {
      return {
        title: "Session expired",
        description: "Please sign in again.",
      };
    }

    if (this.isNetworkError) {
      return {
        title: "Connection problem",
        description: this.message,
      };
    }

    return {
      title: this.message || "Something went wrong",
      description: this.code,
    };
  }
}

export function isApiClientError(error: unknown): error is ApiClientError {
  return error instanceof ApiClientError;
}

export function normalizeApiError(error: unknown): ApiClientError {
  if (isApiClientError(error)) {
    return error;
  }

  if (error instanceof Error) {
    return new ApiClientError({
      message: error.message,
      code: API_ERROR_CODES.network,
      status: 0,
      cause: error,
      isNetworkError: true,
    });
  }

  return new ApiClientError({
    message: "Network error",
    code: API_ERROR_CODES.network,
    status: 0,
    data: error,
    isNetworkError: true,
  });
}

export function errorFromEnvelope(
  envelope: ApiErrorEnvelope,
  status: number,
): ApiClientError {
  return new ApiClientError({
    message: envelope.message,
    code: envelope.error_code,
    status,
    data: envelope.data,
  });
}

export function getToastError(error: unknown): ApiErrorToast {
  return normalizeApiError(error).toToast();
}
