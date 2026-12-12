import { Type } from 'typebox';
import type { RouteRequest, RouteType, TypedResponse } from 'src/core/server';
import type { WebServer } from 'src/core/types';

const params = Type.Object({ id: Type.String() });
const query = Type.Object({ count: Type.Integer({ minimum: 1 }) });
const body = Type.Object({
  label: Type.String(),
  note: Type.Optional(Type.String()),
});
const response = Type.Object({
  id: Type.String(),
  count: Type.Integer(),
  label: Type.String(),
  note: Type.Optional(Type.String()),
});

type Request = RouteRequest<typeof query, typeof body, typeof params>;
type Reply = TypedResponse<typeof response>;

// Compile-time only. No business module or running server is required.
export function checkRouteTypes(server: WebServer): void {
  server.post<RouteType<typeof query, typeof body, typeof params>>(
    '/items/:id',
    {
      schema: { params, querystring: query, body, response: { 200: response } },
    },
    (request: Request): Reply => ({
      id: request.params.id,
      count: request.query.count,
      label: request.body.label,
      note: request.body.note,
    }),
  );
}

export function checkConsumerTypes(request: Request, reply: Reply): void {
  // @ts-expect-error A route parameter has no label.
  request.params.label;
  // @ts-expect-error Ajv coerces the query count to a number.
  request.query.count.toUpperCase();
  // @ts-expect-error The required label is a string.
  request.body.label.toFixed();
  // @ts-expect-error Optional input must be narrowed before use.
  request.body.note.toUpperCase();
  // @ts-expect-error The response count is numeric.
  reply.count = '7';
  // @ts-expect-error An output without the required label is invalid.
  const missingLabel: Reply = { id: 'x', count: 1 };
  void missingLabel;
}
