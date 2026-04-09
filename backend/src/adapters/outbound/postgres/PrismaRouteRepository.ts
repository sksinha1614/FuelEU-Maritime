import { PrismaClient } from '@prisma/client';
import { Route } from '../../../core/domain/Route';
import { RouteRepository, RouteFilters } from '../../../core/ports/RouteRepository';

export class PrismaRouteRepository implements RouteRepository {
  constructor(private prisma: PrismaClient) {}

  async findAll(filters?: RouteFilters): Promise<Route[]> {
    const where: Record<string, unknown> = {};
    if (filters?.vesselType) where.vesselType = filters.vesselType;
    if (filters?.fuelType) where.fuelType = filters.fuelType;
    if (filters?.year) where.year = filters.year;

    return this.prisma.route.findMany({ where, orderBy: { routeId: 'asc' } });
  }

  async findByRouteId(routeId: string): Promise<Route | null> {
    return this.prisma.route.findUnique({ where: { routeId } });
  }

  async findBaseline(): Promise<Route | null> {
    return this.prisma.route.findFirst({ where: { isBaseline: true } });
  }

  async setBaseline(routeId: string): Promise<Route> {
    await this.prisma.route.updateMany({
      where: { isBaseline: true },
      data: { isBaseline: false },
    });

    return this.prisma.route.update({
      where: { routeId },
      data: { isBaseline: true },
    });
  }

  async findNonBaseline(): Promise<Route[]> {
    return this.prisma.route.findMany({
      where: { isBaseline: false },
      orderBy: { routeId: 'asc' },
    });
  }
}
