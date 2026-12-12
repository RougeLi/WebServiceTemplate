import type { AppContainer, IRoute, WebServer } from 'src/core/types';

export function checkRouteResolution(
  container: AppContainer,
  token: string,
  server: WebServer,
): void {
  const route = container.resolve<IRoute>(token);
  route.registerRoutes(server);

  // @ts-expect-error The return type is unknown until the caller supplies it.
  container.resolve(token).registerRoutes(server);
  // @ts-expect-error Dynamic registration does not declare a cradle property.
  container.cradle[token].registerRoutes(server);
  // @ts-expect-error The resolved route requires a server.
  route.registerRoutes();
}
