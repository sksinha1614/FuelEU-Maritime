import { Router, Request, Response } from 'express';
import { GetAllRoutes } from '../../../core/application/GetAllRoutes';
import { SetBaseline } from '../../../core/application/SetBaseline';
import { GetComparison } from '../../../core/application/GetComparison';

export function createRouteController(
  getAllRoutes: GetAllRoutes,
  setBaseline: SetBaseline,
  getComparison: GetComparison
): Router {
  const router = Router();

  router.get('/', async (req: Request, res: Response) => {
    try {
      const filters = {
        vesselType: req.query.vesselType as string | undefined,
        fuelType: req.query.fuelType as string | undefined,
        year: req.query.year ? parseInt(req.query.year as string, 10) : undefined,
      };
      const routes = await getAllRoutes.execute(filters);
      res.json(routes);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  });

  router.post('/:routeId/baseline', async (req: Request, res: Response) => {
    try {
      const route = await setBaseline.execute(req.params.routeId as string);
      res.json(route);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  });

  router.get('/comparison', async (_req: Request, res: Response) => {
    try {
      const result = await getComparison.execute();
      res.json(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  });

  return router;
}
