/** An error with an HTTP status and a message that is safe to show the player. */
export class PublicError extends Error {
  constructor(
    public status: number,
    message: string,
  ) {
    super(message);
  }
}
