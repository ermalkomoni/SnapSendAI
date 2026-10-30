/**
 * Typed client for the SnapSend backend API.
 * Contract: docs/plan/00-project-context.md#api-contract-final-do-not-deviate-without-updating-this-doc
 *
 * No encryption/decryption happens here — this module only moves opaque
 * ciphertext/iv strings to and from the API. See lib/crypto.ts (Phase F2)
 * for the client-side encryption layer.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

/** Mirrors CreateSecretRequest's [AllowedValues(5, 60, 1440, 10080)] in the backend. */
export const EXPIRY_OPTIONS = [
  { label: "5 minutes", minutes: 5 },
  { label: "1 hour", minutes: 60 },
  { label: "1 day", minutes: 1440 },
  { label: "1 week", minutes: 10080 },
] as const;

/** Mirrors CreateSecretRequest's [Range(1, 10)] in the backend. */
export const MAX_VIEWS_RANGE = { min: 1, max: 10 } as const;

/** Mirrors CreateSecretRequest.MaxCiphertextLength (base64 chars) in the backend. */
export const MAX_CIPHERTEXT_LENGTH = 140_000;

/**
 * Mirrors CreateSecretRequest.MaxFileCiphertextLength (base64 chars) in the backend:
 * a 5 MB file plus its encrypted envelope header and GCM tag, base64-encoded.
 */
export const MAX_FILE_CIPHERTEXT_LENGTH = 7_000_000;

/** Non-secret payload type. File names/MIME types live inside the ciphertext. */
export type SecretKind = "text" | "file";

export interface CreateSecretRequest {
  kind: SecretKind;
  ciphertext: string;
  iv: string;
  expiryMinutes: number;
  maxViews: number;
}

export interface CreateSecretResponse {
  id: string;
  deleteToken: string;
}

export interface GetSecretResponse {
  /** Missing on secrets created before file support — treat as "text". */
  kind?: SecretKind;
  ciphertext: string;
  iv: string;
  viewsRemaining: number;
}

/** Shape of ASP.NET Core's default validation failure body (RFC 7807 ProblemDetails). */
interface ValidationProblemBody {
  title?: string;
  errors?: Record<string, string[]>;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
    /** Field -> messages, populated when the API returned a validation ProblemDetails body (400s). */
    public readonly validationErrors?: Record<string, string[]>,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  if (!API_BASE_URL) {
    throw new Error(
      "NEXT_PUBLIC_API_BASE_URL is not set. Add it to .env.local (see .env.example).",
    );
  }

  const response = await fetch(`${API_BASE_URL}${path}`, {
    ...init,
    headers: {
      "Content-Type": "application/json",
      ...init?.headers,
    },
  });

  if (!response.ok) {
    let validationErrors: Record<string, string[]> | undefined;
    if (response.status === 400) {
      try {
        const body = (await response.json()) as ValidationProblemBody;
        validationErrors = body.errors;
      } catch {
        // Body wasn't JSON (or was empty) — fall through with no field-level detail.
      }
    }

    throw new ApiError(
      response.status,
      `${init?.method ?? "GET"} ${path} failed with status ${response.status}`,
      validationErrors,
    );
  }

  if (response.status === 204) {
    return undefined as T;
  }

  return (await response.json()) as T;
}

export function createSecret(payload: CreateSecretRequest): Promise<CreateSecretResponse> {
  return request<CreateSecretResponse>("/api/secrets", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export function getSecret(id: string): Promise<GetSecretResponse> {
  return request<GetSecretResponse>(`/api/secrets/${encodeURIComponent(id)}`);
}

export function deleteSecret(id: string, deleteToken: string): Promise<void> {
  const query = new URLSearchParams({ token: deleteToken });
  return request<void>(`/api/secrets/${encodeURIComponent(id)}?${query.toString()}`, {
    method: "DELETE",
  });
}
