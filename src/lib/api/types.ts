export type ApiMeta = Record<string, unknown> | null;

export interface ApiSuccessEnvelope<TData, TMeta extends ApiMeta = ApiMeta> {
  success: true;
  message: string;
  data: TData;
  meta: TMeta;
}

export interface ApiErrorEnvelope {
  success: false;
  message: string;
  error_code: string;
  data: null;
  meta?: null;
}

export type ApiEnvelope<TData, TMeta extends ApiMeta = ApiMeta> =
  | ApiSuccessEnvelope<TData, TMeta>
  | ApiErrorEnvelope;

export interface AuthTokens {
  accessToken: string;
  refreshToken?: string | null;
}

export interface RefreshTokenPayload {
  refresh: string;
}

export interface RefreshTokenResponse {
  access?: string;
  accessToken?: string;
  access_token?: string;
  refresh?: string;
  refreshToken?: string;
  refresh_token?: string;
}

export type ApiResponseType = "json" | "blob" | "text" | "void";

export interface ApiRequestOptions extends Omit<
  RequestInit,
  "body" | "headers"
> {
  auth?: boolean;
  body?: unknown;
  headers?: HeadersInit;
  retryOnUnauthorized?: boolean;
  responseType?: ApiResponseType;
}

export interface DownloadFileOptions extends Omit<
  ApiRequestOptions,
  "responseType"
> {
  filename?: string;
}

export interface PaginatedApiResult<TData, TMeta> {
  data: TData[];
  meta: TMeta;
}

export interface ApiClientConfig {
  baseUrl: string;
  refreshEndpoint?: string;
  getAccessToken?: () => string | null;
  getRefreshToken?: () => string | null;
  setTokens?: (tokens: AuthTokens) => void;
  clearTokens?: () => void;
  onUnauthorized?: () => void;
}

export type ApiErrorToast = {
  title: string;
  description?: string;
};
