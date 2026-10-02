export class NotFoundError extends Error {
  constructor(msg) {
    super(msg);
    this.statusCode = 404;
  }
}

export class ConflictError extends Error {
  constructor(msg) {
    super(msg);
    this.statusCode = 409;
  }
}

export class InsufficientStockError extends Error {
  constructor(msg) {
    super(msg);
    this.statusCode = 422;
  }
}

export class BusinessRuleError extends Error {
  constructor(msg) {
    super(msg);
    this.statusCode = 400;
  }
}
