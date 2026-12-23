/** Minimal response shape the Vercel Node runtime passes to these handlers. */
export interface JsonResponse {
  status(code: number): { json(body: unknown): void };
}
