/** Thrown by the client for any failed call. `status` is the HTTP status when there is one. */
export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status?: number,
  ) {
    super(message);
    this.name = 'ApiError';
  }
}
