import { API_ERROR_CODES, ApiClientError, errorFromEnvelope } from "./errors";
import {
  appendPaginationParams,
  normalizePaginationMeta,
  type PaginationMeta,
  type PaginationParams,
} from "./pagination";
import type {
  ApiClientConfig,
  ApiEnvelope,
  ApiErrorEnvelope,
  ApiRequestOptions,
  AuthTokens,
  DownloadFileOptions,
  PaginatedApiResult,
  RefreshTokenResponse,
} from "./types";

const ACCESS_TOKEN_KEY = "zentrik.access_token";
const REFRESH_TOKEN_KEY = "zentrik.refresh_token";
const DEFAULT_REFRESH_ENDPOINT = "/api/v1/auth/refresh";

function isBrowser() {
  return typeof window !== "undefined";
}

function readStoredToken(key: string) {
  if (!isBrowser()) {
    return null;
  }

  return window.localStorage.getItem(key);
}

function writeStoredTokens(tokens: AuthTokens) {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.setItem(ACCESS_TOKEN_KEY, tokens.accessToken);

  if (tokens.refreshToken) {
    window.localStorage.setItem(REFRESH_TOKEN_KEY, tokens.refreshToken);
  }
}

function clearStoredTokens() {
  if (!isBrowser()) {
    return;
  }

  window.localStorage.removeItem(ACCESS_TOKEN_KEY);
  window.localStorage.removeItem(REFRESH_TOKEN_KEY);
}

function resolveTokenPayload(data: RefreshTokenResponse): AuthTokens {
  const accessToken = data.accessToken ?? data.access_token ?? data.access;
  const refreshToken = data.refreshToken ?? data.refresh_token ?? data.refresh;

  if (!accessToken) {
    throw new ApiClientError({
      message: "Refresh response did not include an access token.",
      code: API_ERROR_CODES.refreshFailed,
      status: 401,
      data,
    });
  }

  return { accessToken, refreshToken };
}

function getFilenameFromDisposition(disposition: string | null) {
  if (!disposition) {
    return null;
  }

  const utf8Match = disposition.match(/filename\*=UTF-8''([^;]+)/i);
  if (utf8Match?.[1]) {
    return decodeURIComponent(utf8Match[1].replaceAll('"', ""));
  }

  const filenameMatch = disposition.match(/filename="?([^"]+)"?/i);
  return filenameMatch?.[1] ?? null;
}

function isFormBody(body: unknown): body is FormData {
  return typeof FormData !== "undefined" && body instanceof FormData;
}

export class ApiClient {
  private readonly baseUrl: string;
  private readonly refreshEndpoint: string;
  private getAccessToken: () => string | null;
  private getRefreshToken: () => string | null;
  private setTokens: (tokens: AuthTokens) => void;
  private clearTokens: () => void;
  private onUnauthorized?: () => void;
  private refreshPromise: Promise<AuthTokens> | null = null;

  constructor(config: ApiClientConfig) {
    this.baseUrl = config.baseUrl.replace(/\/$/, "");
    this.refreshEndpoint = config.refreshEndpoint ?? DEFAULT_REFRESH_ENDPOINT;
    this.getAccessToken =
      config.getAccessToken ?? (() => readStoredToken(ACCESS_TOKEN_KEY));
    this.getRefreshToken =
      config.getRefreshToken ?? (() => readStoredToken(REFRESH_TOKEN_KEY));
    this.setTokens = config.setTokens ?? writeStoredTokens;
    this.clearTokens = config.clearTokens ?? clearStoredTokens;
    this.onUnauthorized = config.onUnauthorized;
  }

  configure(config: Partial<Omit<ApiClientConfig, "baseUrl">>) {
    if (config.getAccessToken) {
      this.getAccessToken = config.getAccessToken;
    }

    if (config.getRefreshToken) {
      this.getRefreshToken = config.getRefreshToken;
    }

    if (config.setTokens) {
      this.setTokens = config.setTokens;
    }

    if (config.clearTokens) {
      this.clearTokens = config.clearTokens;
    }

    if (config.onUnauthorized) {
      this.onUnauthorized = config.onUnauthorized;
    }
  }

  setAuthTokens(tokens: AuthTokens) {
    this.setTokens(tokens);
  }

  getAuthTokens(): AuthTokens | null {
    const accessToken = this.getAccessToken();
    const refreshToken = this.getRefreshToken();

    if (!accessToken && !refreshToken) {
      return null;
    }

    return {
      accessToken: accessToken ?? "",
      refreshToken,
    };
  }

  hasAuthTokens() {
    return !!this.getAccessToken() || !!this.getRefreshToken();
  }

  clearAuthTokens() {
    this.clearTokens();
  }

  async refreshAuth(): Promise<AuthTokens> {
    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      throw new ApiClientError({
        message: "No refresh token available",
        code: API_ERROR_CODES.refreshFailed,
        status: 401,
      });
    }
    return this.refreshTokens(refreshToken);
  }

  async get<TData>(endpoint: string, options?: ApiRequestOptions) {
    return this.request<TData>(endpoint, { ...options, method: "GET" });
  }

  async getEnvelope<TData>(endpoint: string, options?: ApiRequestOptions) {
    return this.requestEnvelope<TData>(endpoint, { ...options, method: "GET" });
  }

  async getPaginated<TData>(
    endpoint: string,
    params?: PaginationParams,
    options?: ApiRequestOptions,
  ): Promise<PaginatedApiResult<TData, PaginationMeta>> {
    const envelope = await this.getEnvelope<TData[]>(
      appendPaginationParams(endpoint, params),
      options,
    );

    return {
      data: envelope.data,
      meta: normalizePaginationMeta(envelope.meta),
    };
  }

  async post<TData>(
    endpoint: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ) {
    return this.request<TData>(endpoint, { ...options, method: "POST", body });
  }

  async put<TData>(
    endpoint: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ) {
    return this.request<TData>(endpoint, { ...options, method: "PUT", body });
  }

  async patch<TData>(
    endpoint: string,
    body?: unknown,
    options?: ApiRequestOptions,
  ) {
    return this.request<TData>(endpoint, { ...options, method: "PATCH", body });
  }

  async delete<TData>(endpoint: string, options?: ApiRequestOptions) {
    return this.request<TData>(endpoint, { ...options, method: "DELETE" });
  }

  async download(endpoint: string, options: DownloadFileOptions = {}) {
    const response = await this.rawRequest(endpoint, {
      ...options,
      responseType: "blob",
    });
    const blob = await response.blob();
    const filename =
      options.filename ??
      getFilenameFromDisposition(response.headers.get("content-disposition")) ??
      "download";

    if (isBrowser()) {
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = filename;
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    }

    return { blob, filename };
  }

  private async request<TData>(
    endpoint: string,
    options: ApiRequestOptions = {},
  ) {
    const envelope = await this.requestEnvelope<TData>(endpoint, options);
    return envelope.data;
  }

  private async requestEnvelope<TData>(
    endpoint: string,
    options: ApiRequestOptions = {},
  ) {
    const response = await this.rawRequest(endpoint, options);

    if (options.responseType === "void" || response.status === 204) {
      return {
        success: true,
        message: "",
        data: undefined as TData,
        meta: null,
      } satisfies ApiEnvelope<TData>;
    }

    if (options.responseType === "text") {
      return {
        success: true,
        message: "",
        data: (await response.text()) as TData,
        meta: null,
      } satisfies ApiEnvelope<TData>;
    }

    if (options.responseType === "blob") {
      return {
        success: true,
        message: "",
        data: (await response.blob()) as TData,
        meta: null,
      } satisfies ApiEnvelope<TData>;
    }

    const envelope = (await response.json()) as ApiEnvelope<TData>;

    if (!envelope.success) {
      throw errorFromEnvelope(envelope, response.status);
    }

    return envelope;
  }

  private async rawRequest(
    endpoint: string,
    options: ApiRequestOptions = {},
  ): Promise<Response> {
    if (!this.baseUrl) {
      throw new ApiClientError({
        message: "NEXT_PUBLIC_API_URL is not configured.",
        code: API_ERROR_CODES.missingBaseUrl,
        status: 0,
      });
    }

    const response = await this.tryFetch(endpoint, options);

    if (response.status !== 401 || options.retryOnUnauthorized === false) {
      await this.throwIfHttpError(response);
      return response;
    }

    const refreshToken = this.getRefreshToken();
    if (!refreshToken) {
      this.handleUnauthorized();
      await this.throwIfHttpError(response);
      return response;
    }

    try {
      await this.refreshTokens(refreshToken);
      const retryResponse = await this.tryFetch(endpoint, {
        ...options,
        retryOnUnauthorized: false,
      });
      await this.throwIfHttpError(retryResponse);
      return retryResponse;
    } catch (error) {
      this.handleUnauthorized();
      if (error instanceof ApiClientError) {
        throw error;
      }

      await this.throwIfHttpError(response);
      return response;
    }
  }

  private async tryFetch(endpoint: string, options: ApiRequestOptions) {
    try {
      return await this.fetchWithAuth(endpoint, options);
    } catch (error) {
      throw new ApiClientError({
        message: error instanceof Error ? error.message : "Network error",
        code: API_ERROR_CODES.network,
        status: 0,
        cause: error,
        isNetworkError: true,
      });
    }
  }

  private async fetchWithAuth(endpoint: string, options: ApiRequestOptions) {
    const headers = new Headers(options.headers);
    const body = this.serializeBody(options.body, headers);

    if (options.auth !== false) {
      const accessToken = this.getAccessToken();
      if (accessToken) {
        headers.set("Authorization", `Bearer ${accessToken}`);
      }
    }

    return fetch(this.resolveUrl(endpoint), {
      ...options,
      body,
      headers,
    });
  }

  private serializeBody(body: unknown, headers: Headers) {
    if (body === undefined || body === null) {
      return undefined;
    }

    if (
      typeof body === "string" ||
      (typeof Blob !== "undefined" && body instanceof Blob) ||
      body instanceof ArrayBuffer ||
      isFormBody(body)
    ) {
      return body as BodyInit;
    }

    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }

    return JSON.stringify(body);
  }

  private resolveUrl(endpoint: string) {
    if (/^https?:\/\//i.test(endpoint)) {
      throw new ApiClientError({
        message:
          "API requests must use relative endpoints and NEXT_PUBLIC_API_URL.",
        code: API_ERROR_CODES.invalidResponse,
        status: 0,
        data: { endpoint },
      });
    }

    return `${this.baseUrl}${endpoint.startsWith("/") ? "" : "/"}${endpoint}`;
  }

  private async throwIfHttpError(response: Response) {
    if (response.ok) {
      return;
    }

    const envelope = await this.safeErrorEnvelope(response);
    if (envelope) {
      throw errorFromEnvelope(envelope, response.status);
    }

    let fallbackMessage = `Request failed with status ${response.status}.`;
    try {
      const text = await response.clone().text();
      if (text) {
        fallbackMessage += ` ${text.slice(0, 300)}`;
      }
    } catch {
      // ignore
    }

    throw new ApiClientError({
      message: fallbackMessage,
      code:
        response.status === 401
          ? API_ERROR_CODES.unauthorized
          : API_ERROR_CODES.invalidResponse,
      status: response.status,
    });
  }

  private async safeErrorEnvelope(response: Response) {
    try {
      const body = (await response.clone().json()) as Record<string, unknown>;

      // Standard ApiErrorEnvelope
      if (body.success === false && typeof body.message === "string" && typeof body.error_code === "string") {
        return body as unknown as ApiErrorEnvelope;
      }

      // Fallback: any JSON body with a message field — synthesize an envelope
      if (typeof body.message === "string") {
        return {
          success: false,
          message: body.message as string,
          error_code: (typeof body.error_code === "string" ? body.error_code : "VALIDATION_ERROR") as string,
          data: null,
        } satisfies ApiErrorEnvelope;
      }

      // Laravel-style: { message: "...", errors: { field: [...] } }
      if (body.errors && typeof body.errors === "object") {
        const firstError = Object.values(body.errors as Record<string, string[]>)
          .flat()
          .find((e): e is string => typeof e === "string");

        return {
          success: false,
          message: firstError ?? "Validation failed",
          error_code: "VALIDATION_ERROR",
          data: null,
        } satisfies ApiErrorEnvelope;
      }

      // FastAPI-style: { detail: [{ msg: "...", loc: [...] }] }
      if (Array.isArray(body.detail)) {
        const details = body.detail as Array<{ msg?: string; loc?: string[] }>;
        const messages = details
          .map((d) => d.msg)
          .filter((m): m is string => typeof m === "string");

        return {
          success: false,
          message: messages.join("; ") || "Validation failed",
          error_code: "VALIDATION_ERROR",
          data: null,
        } satisfies ApiErrorEnvelope;
      }
    } catch {
      return null;
    }

    return null;
  }

  private async refreshTokens(refreshToken: string) {
    if (!this.refreshPromise) {
      this.refreshPromise = this.request<RefreshTokenResponse>(
        this.refreshEndpoint,
        {
          method: "POST",
          auth: false,
          retryOnUnauthorized: false,
          body: { refresh_token: refreshToken },
        },
      )
        .then(resolveTokenPayload)
        .then((tokens) => {
          this.setTokens(tokens);
          return tokens;
        })
        .finally(() => {
          this.refreshPromise = null;
        });
    }

    return this.refreshPromise;
  }

  private handleUnauthorized() {
    this.clearTokens();
    this.onUnauthorized?.();
  }
}

export const apiClient = new ApiClient({
  baseUrl: process.env.NEXT_PUBLIC_API_URL ?? "",
});
