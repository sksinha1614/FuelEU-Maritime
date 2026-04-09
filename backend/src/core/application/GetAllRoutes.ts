import { Route } from '../domain/Route';
import { RouteRepository, RouteFilters } from '../ports/RouteRepository';

export class GetAllRoutes {
  constructor(private routeRepo: RouteRepository) {}

  async execute(filters?: RouteFilters): Promise<Route[]> {
    return this.routeRepo.findAll(filters);
  }
}
