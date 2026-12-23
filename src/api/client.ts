export class ApiError extends Error {
  public readonly status: number;
  public readonly endpoint: string;
  public readonly isNetworkError: boolean;
  public readonly fieldErrors?: Record<string, string>;

  constructor(options: {
    message: string;
    status: number;
    endpoint: string;
    isNetworkError?: boolean;
    fieldErrors?: Record<string, string>;
  }) {
    super(options.message);
    this.name = 'ApiError';
    this.status = options.status;
    this.endpoint = options.endpoint;
    this.isNetworkError = Boolean(options.isNetworkError);
    this.fieldErrors = options.fieldErrors;
  }
}

type AuthHeaderProvider = () => string | null;
type UnauthorizedHandler = () => void;

let authHeaderProvider: AuthHeaderProvider = () => null;
let unauthorizedHandler: UnauthorizedHandler | null = null;

export function configureApiClient(options: {
  getAuthHeader: AuthHeaderProvider;
  onUnauthorized?: UnauthorizedHandler;
}): void {
  authHeaderProvider = options.getAuthHeader;
  unauthorizedHandler = options.onUnauthorized ?? null;
}

export function encodeBasicAuthHeader(username: string, password: string): string {
  const bytes = new TextEncoder().encode(`${username}:${password}`);
  let binary = '';
  for (let i = 0; i < bytes.length; i += 1) {
    binary += String.fromCharCode(bytes[i]);
  }
  return `Basic ${btoa(binary)}`;
}

const CONFIDENTIAL_FIELDS = [
  'confidentialHqAddress',
  'confidentialExactAddress',
  'confidentialWorkerCount',
  'confidentialContractRef',
  'confidentialDefaultUnitPrice',
  'confidentialCurrency',
  'confidentialUnitPrice',
];

function mentionsConfidentialField(text: string): string | null {
  for (const field of CONFIDENTIAL_FIELDS) {
    if (text.includes(field)) {
      return field;
    }
  }
  return null;
}

async function parseErrorResponse(response: Response, endpoint: string): Promise<ApiError> {
  const status = response.status;

  if (status === 401) {
    return new ApiError({
      message: 'Authentication failed (HTTP 401). Please check your username and password.',
      status,
      endpoint,
    });
  }

  if (status === 403) {
    return new ApiError({
      message: 'Access denied (HTTP 403). Your account does not have permission for this operation.',
      status,
      endpoint,
    });
  }

  if (status === 502 || status === 503 || status === 504) {
    let proxyMessage =
      'Unable to reach the ThreadTrace Spring Boot backend at http://localhost:8080. Verify the backend service is running.';
    try {
      const contentType = response.headers.get('content-type') || '';
      if (contentType.includes('application/json')) {
        const payload = (await response.json()) as Record<string, unknown>;
        if (typeof payload.message === 'string' && payload.message.trim()) {
          proxyMessage = payload.message;
        }
      }
    } catch {
      // Fall back to default unreachable backend message.
    }
    return new ApiError({
      message: proxyMessage,
      status,
      endpoint,
      isNetworkError: true,
    });
  }

  const contentType = response.headers.get('content-type') || '';
  let message = `Request failed with HTTP ${status}.`;
  let fieldErrors: Record<string, string> | undefined;

  try {
    if (contentType.includes('application/json') || contentType.includes('application/problem+json')) {
      const payload = (await response.json()) as Record<string, unknown>;
      if (typeof payload.detail === 'string' && payload.detail.trim()) {
        message = payload.detail;
      } else if (typeof payload.message === 'string' && payload.message.trim()) {
        message = payload.message;
      } else if (typeof payload.title === 'string' && payload.title.trim()) {
        message = payload.title;
      } else if (typeof payload.error === 'string' && payload.error.trim()) {
        message = payload.error;
      }

      if (payload.errors && typeof payload.errors === 'object' && !Array.isArray(payload.errors)) {
        fieldErrors = Object.fromEntries(
          Object.entries(payload.errors as Record<string, unknown>).map(([k, v]) => [k, String(v)])
        );
      } else if (Array.isArray(payload.errors)) {
        const joined = payload.errors
          .map((item) => {
            if (typeof item === 'string') return item;
            if (item && typeof item === 'object') {
              const obj = item as Record<string, unknown>;
              if (obj.field && obj.defaultMessage) return `${obj.field}: ${obj.defaultMessage}`;
              if (obj.message) return String(obj.message);
            }
            return '';
          })
          .filter(Boolean)
          .join('; ');
        if (joined) message = joined;
      }
    } else {
      const text = await response.text();
      if (text && text.trim().length > 0 && text.trim().length < 400) {
        message = text.trim();
      }
    }
  } catch {
    // Keep default HTTP status message when response body cannot be parsed.
  }

  const confidentialMention = mentionsConfidentialField(message);
  if (confidentialMention) {
    message = `${message} (Note: This backend endpoint requires a confidential field (${confidentialMention}) which the frontend intentionally does not collect or fabricate.)`;
  }

  return new ApiError({
    message,
    status,
    endpoint,
    fieldErrors,
  });
}

export interface RequestOptions {
  method?: 'GET' | 'POST' | 'PUT';
  body?: unknown;
  authHeaderOverride?: string;
  signal?: AbortSignal;
  skipUnauthorizedCallback?: boolean;
}

export async function apiRequest<T>(endpoint: string, options: RequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    authHeaderOverride,
    signal,
    skipUnauthorizedCallback = false,
  } = options;

  const authHeader = authHeaderOverride ?? authHeaderProvider();
  const headers: Record<string, string> = {
    Accept: 'application/json',
  };

  if (authHeader) {
    headers.Authorization = authHeader;
  }

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response: Response;
  try {
    response = await fetch(endpoint, {
      method,
      headers,
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err instanceof DOMException && err.name === 'AbortError') {
      throw err;
    }
    throw new ApiError({
      message:
        'Could not connect to the ThreadTrace backend (http://localhost:8080). Ensure your Spring Boot server is running.',
      status: 0,
      endpoint,
      isNetworkError: true,
    });
  }

  if (!response.ok) {
    const apiError = await parseErrorResponse(response, endpoint);
    if (response.status === 401 && !skipUnauthorizedCallback && unauthorizedHandler) {
      unauthorizedHandler();
    }
    throw apiError;
  }

  if (response.status === 204) {
    return undefined as T;
  }

  const text = await response.text();
  if (!text) {
    return undefined as T;
  }

  const contentType = (response.headers.get('content-type') || '').toLowerCase();
  if (contentType.includes('text/html')) {
    throw new ApiError({
      message:
        'Received an HTML page instead of JSON from /api. Verify your Spring Boot backend is running on http://localhost:8080.',
      status: 503,
      endpoint,
      isNetworkError: true,
    });
  }

  try {
    return JSON.parse(text) as T;
  } catch {
    throw new ApiError({
      message: 'Unexpected non-JSON response received from the ThreadTrace API.',
      status: response.status,
      endpoint,
    });
  }
}

export function buildQueryString(params: Record<string, string | undefined | null>): string {
  const searchParams = new URLSearchParams();
  Object.entries(params).forEach(([key, value]) => {
    if (value !== undefined && value !== null && value.trim() !== '') {
      searchParams.set(key, value.trim());
    }
  });
  const query = searchParams.toString();
  return query ? `?${query}` : '';
}
