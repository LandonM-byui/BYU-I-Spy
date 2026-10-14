export class InvalidFindCountError extends Error {
  constructor() {
    super('Find count must be a positive whole number.');
    this.name = 'InvalidFindCountError';
  }
}
