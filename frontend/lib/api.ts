/**
 * Typed client for the SnapSend backend API.
 * Contract: docs/plan/00-project-context.md#api-contract-final-do-not-deviate-without-updating-this-doc
 *
 * No encryption/decryption happens here — this module only moves opaque
 * ciphertext/iv strings to and from the API. See lib/crypto.ts (Phase F2)
 * for the client-side encryption layer.
 */

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "";

export interface CreateSecretRequest {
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
  ciphertext: string;
  iv: string;
  viewsRemaining: number;
}

export class ApiError extends Error {
  constructor(
    public readonly status: number,
    message: string,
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
    throw new ApiError(
      response.status,
      `${init?.method ?? "GET"} ${path} failed with status ${response.status}`,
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
