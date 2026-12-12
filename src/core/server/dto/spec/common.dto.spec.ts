import {
  BadRequestResponse,
  CommonSchema,
  InternalServerErrorResponse,
  NotFoundResponse,
  UnauthorizedResponse,
} from '../common.dto';

describe('common HTTP response schemas', () => {
  it('loads the runtime schemas used by routes and documentation', () => {
    expect(CommonSchema[400]).toBe(BadRequestResponse);
    expect(CommonSchema[401]).toBe(UnauthorizedResponse);
    expect(CommonSchema[404]).toBe(NotFoundResponse);
    expect(CommonSchema[500]).toBe(InternalServerErrorResponse);
    expect(InternalServerErrorResponse.required).toEqual(['message']);
    expect(InternalServerErrorResponse.properties.message.const).toBe(
      'Internal server error',
    );
  });
});
