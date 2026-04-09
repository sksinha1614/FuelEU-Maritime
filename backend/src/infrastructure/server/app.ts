import express from 'express';
import cors from 'cors';
import { PrismaClient } from '@prisma/client';

import { PrismaRouteRepository } from '../../adapters/outbound/postgres/PrismaRouteRepository';
import { PrismaComplianceRepository } from '../../adapters/outbound/postgres/PrismaComplianceRepository';
import { PrismaBankRepository } from '../../adapters/outbound/postgres/PrismaBankRepository';
import { PrismaPoolRepository } from '../../adapters/outbound/postgres/PrismaPoolRepository';

import { GetAllRoutes } from '../../core/application/GetAllRoutes';
import { SetBaseline } from '../../core/application/SetBaseline';
import { GetComparison } from '../../core/application/GetComparison';
import { ComputeCB } from '../../core/application/ComputeCB';
import { GetAdjustedCB } from '../../core/application/GetAdjustedCB';
import { BankSurplus } from '../../core/application/BankSurplus';
import { ApplyBanked } from '../../core/application/ApplyBanked';
import { CreatePool } from '../../core/application/CreatePool';

import { createRouteController } from '../../adapters/inbound/http/routeController';
import { createComplianceController } from '../../adapters/inbound/http/complianceController';
import { createBankingController } from '../../adapters/inbound/http/bankingController';
import { createPoolingController } from '../../adapters/inbound/http/poolingController';

export function createApp(prisma: PrismaClient) {
  const app = express();
  app.use(cors());
  app.use(express.json());

  // Repositories (outbound adapters)
  const routeRepo = new PrismaRouteRepository(prisma);
  const complianceRepo = new PrismaComplianceRepository(prisma);
  const bankRepo = new PrismaBankRepository(prisma);
  const poolRepo = new PrismaPoolRepository(prisma);

  // Use cases (application layer)
  const getAllRoutes = new GetAllRoutes(routeRepo);
  const setBaseline = new SetBaseline(routeRepo);
  const getComparison = new GetComparison(routeRepo);
  const computeCB = new ComputeCB(routeRepo, complianceRepo);
  const getAdjustedCB = new GetAdjustedCB(routeRepo, complianceRepo, bankRepo);
  const bankSurplus = new BankSurplus(routeRepo, complianceRepo, bankRepo);
  const applyBanked = new ApplyBanked(routeRepo, complianceRepo, bankRepo);
  const createPool = new CreatePool(poolRepo);

  // Controllers (inbound adapters)
  app.use('/routes', createRouteController(getAllRoutes, setBaseline, getComparison));
  app.use('/compliance', createComplianceController(computeCB, getAdjustedCB));
  app.use('/banking', createBankingController(bankSurplus, applyBanked, bankRepo));
  app.use('/pools', createPoolingController(createPool));

  // Health check
  app.get('/health', (_req, res) => {
    res.json({ status: 'ok' });
  });

  return app;
}
