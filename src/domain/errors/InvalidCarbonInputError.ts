import { CarbonErrorCode } from '../../types/carbon.types';

export class InvalidCarbonInputError extends Error {
  public readonly code: CarbonErrorCode;

  constructor(code: CarbonErrorCode, message: string) {
    super(message);
    this.name = 'InvalidCarbonInputError';
    this.code = code;
    Object.setPrototypeOf(this, InvalidCarbonInputError.prototype);
  }
}
