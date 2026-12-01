/** A broken business rule (SRS R1..R6). ApiExceptionFilter turns it into HTTP 422. */
export class DomainError extends Error {
  constructor(message: string, readonly field?: string) {
    super(message);
  }
}
