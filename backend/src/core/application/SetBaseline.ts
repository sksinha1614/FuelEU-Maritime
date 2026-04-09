import { Route } from '../domain/Route';
import { RouteRepository } from '../ports/RouteRepository';

export class SetBaseline {
  constructor(private routeRepo: RouteRepository) {}

  async execute(routeId: string): Promise<Route> {
    const route = await this.routeRepo.findByRouteId(routeId);
    if (!route) {
      throw new Error(`Route ${routeId} not found`);
    }
    return this.routeRepo.setBaseline(routeId);
  }
}
