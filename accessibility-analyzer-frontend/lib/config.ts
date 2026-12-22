/**
 * Base URL of the analyzer backend.
 * Set NEXT_PUBLIC_BACKEND_URL in `.env.local` (see `.env.example`).
 */
export const BACKEND_URL: string =
  process.env.NEXT_PUBLIC_BACKEND_URL ?? "http://localhost:5001";
