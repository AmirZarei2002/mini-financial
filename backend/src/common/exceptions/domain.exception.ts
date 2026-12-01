/** A broken business rule (SRS R1..R6). AllExceptionsFilter turns it into HTTP 422. */
export class DomainException extends Error {
  constructor(
    message: string,
    readonly property?: string,
  ) {
    super(message);
  }
}
