import { Router, Request, Response } from 'express';
import { BankSurplus } from '../../../core/application/BankSurplus';
import { ApplyBanked } from '../../../core/application/ApplyBanked';
import { BankRepository } from '../../../core/ports/BankRepository';

export function createBankingController(
  bankSurplus: BankSurplus,
  applyBanked: ApplyBanked,
  bankRepo: BankRepository
): Router {
  const router = Router();

  router.get('/records', async (req: Request, res: Response) => {
    try {
      const shipId = req.query.shipId as string;
      const year = req.query.year
        ? parseInt(req.query.year as string, 10)
        : undefined;

      if (!shipId) {
        res.status(400).json({ error: 'shipId is required' });
        return;
      }

      const records = year
        ? await bankRepo.findByShipAndYear(shipId, year)
        : await bankRepo.findByShip(shipId);
      res.json(records);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(500).json({ error: message });
    }
  });

  router.post('/bank', async (req: Request, res: Response) => {
    try {
      const { shipId, year } = req.body;
      if (!shipId || !year) {
        res.status(400).json({ error: 'shipId and year are required' });
        return;
      }
      const entry = await bankSurplus.execute(shipId, year);
      res.status(201).json(entry);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  });

  router.post('/apply', async (req: Request, res: Response) => {
    try {
      const { shipId, year, amount } = req.body;
      if (!shipId || !year || amount === undefined) {
        res
          .status(400)
          .json({ error: 'shipId, year, and amount are required' });
        return;
      }
      const result = await applyBanked.execute(shipId, year, amount);
      res.json(result);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  });

  return router;
}
