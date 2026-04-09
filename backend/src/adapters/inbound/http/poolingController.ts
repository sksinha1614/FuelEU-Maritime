import { Router, Request, Response } from 'express';
import { CreatePool } from '../../../core/application/CreatePool';

export function createPoolingController(createPool: CreatePool): Router {
  const router = Router();

  router.post('/', async (req: Request, res: Response) => {
    try {
      const { year, members } = req.body;
      if (!year || !members || !Array.isArray(members)) {
        res
          .status(400)
          .json({ error: 'year and members array are required' });
        return;
      }
      const pool = await createPool.execute({ year, members });
      res.status(201).json(pool);
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : 'Unknown error';
      res.status(400).json({ error: message });
    }
  });

  return router;
}
