import { Router, Request, Response } from 'express';
import { ComputeCB } from '../../../core/application/ComputeCB';
import { GetAdjustedCB } from '../../../core/application/GetAdjustedCB';

export function createComplianceController(
  computeCB: ComputeCB,
  getAdjustedCB: GetAdjustedCB
): Router {
  const router = Router();

  router.get('/cb', async (req: Request, res: Response) => {
    try {
      const shipId = req.query.shipId as string;
      const year = parseInt(req.query.year as string, 10);

      if (!shipId || isNaN(year)) {
        res.status(400).json({ error: 'shipId and year are required' });
        return;
      }

      const result = await computeCB.execute(shipId, year);
      res.json(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  });

  router.get('/adjusted-cb', async (req: Request, res: Response) => {
    try {
      const shipId = req.query.shipId as string | undefined;
      const year = parseInt(req.query.year as string, 10);

      if (isNaN(year)) {
        res.status(400).json({ error: 'year is required' });
        return;
      }

      if (shipId) {
        const result = await getAdjustedCB.execute(shipId, year);
        res.json(result);
      } else {
        const results = await getAdjustedCB.executeForAllShips(year);
        res.json(results);
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  });

  return router;
}
