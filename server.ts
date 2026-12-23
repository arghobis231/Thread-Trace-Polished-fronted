import 'dotenv/config';
import crypto from 'node:crypto';
import fs from 'node:fs';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import express from 'express';
import type { NextFunction, Request, Response } from 'express';
import { createServer as createViteServer } from 'vite';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const HOST = '0.0.0.0';
const EXTERNAL_API_TARGET = (process.env.VITE_API_TARGET || '').trim();

interface OrganizationRecord {
  id: string;
  orgCode: string;
  legalName: string;
  displayName: string;
  orgType: string;
  countryCode: string;
  publicRegionLabel: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface FacilityRecord {
  id: string;
  organizationId: string;
  facilityCode: string;
  facilityName: string;
  facilityType: string;
  countryCode: string;
  publicRegionLabel: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface ProductionLineRecord {
  id: string;
  facilityId: string;
  lineCode: string;
  lineName: string;
  processCapability: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

interface BrandSupplierLinkRecord {
  id: string;
  brandId: string;
  supplierOrgId: string;
  tierLevel: number;
  relationshipStatus: string;
  createdAt: string;
  updatedAt: string;
}

interface ProductionLotRecord {
  id: string;
  brandId: string;
  supplierOrgId: string;
  facilityId: string;
  productStyleId: string | null;
  lotCode: string;
  lotKind: string;
  materialType: string;
  status: string;
  allocationMethod: string;
  initialMassKg: number | null;
  remainingMassKg: number | null;
  initialPieceCount: number | null;
  remainingPieceCount: number | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

interface ProcessEventRecord {
  id: string;
  brandId: string;
  facilityId: string;
  productionLineId: string | null;
  processTypeCode: string;
  chainSequence: number;
  occurredAt: string;
  totalInputMassKg: number;
  totalOutputMassKg: number;
  recordedLossMassKg: number;
  massBalanceStatus: string;
  eventHash: string;
  finalized: boolean;
  finalizedAt: string | null;
}

function sha256Hex(input: string): string {
  return crypto.createHash('sha256').update(input).digest('hex');
}

function createInitialStore() {
  const baseTime = '2026-02-10T09:00:00.000Z';
  const updatedTime = '2026-02-18T14:30:00.000Z';

  const brandId = 'a1000000-0000-4000-8000-000000000001';
  const supplierOrgId = 'a1000000-0000-4000-8000-000000000002';
  const millOrgId = 'a1000000-0000-4000-8000-000000000010';
  const dyehouseOrgId = 'a1000000-0000-4000-8000-000000000011';

  const facilityId1 = 'a1000000-0000-4000-8000-000000000003';
  const facilityId2 = 'a1000000-0000-4000-8000-000000000004';
  const facilityId3 = 'a1000000-0000-4000-8000-000000000012';
  const facilityId4 = 'a1000000-0000-4000-8000-000000000013';

  const productStyleId = 'a1000000-0000-4000-8000-000000000005';

  const organizations: OrganizationRecord[] = [
    {
      id: brandId,
      orgCode: 'AARONG-DEMO',
      legalName: 'Aarong Heritage Apparel (DEMO ONLY)',
      displayName: 'Aarong (DEMO ONLY)',
      orgType: 'BRAND',
      countryCode: 'BD',
      publicRegionLabel: 'Dhaka Division',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: updatedTime,
    },
    {
      id: supplierOrgId,
      orgCode: 'PTW-SIM',
      legalName: 'Padma Textile Works Ltd. (SIMULATED)',
      displayName: 'Padma Textile Works (SIMULATED)',
      orgType: 'MANUFACTURER',
      countryCode: 'BD',
      publicRegionLabel: 'Gazipur District',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: updatedTime,
    },
    {
      id: millOrgId,
      orgCode: 'BOSM-SIM',
      legalName: 'Bengal Organic Spinning Mill Ltd. (SIMULATED)',
      displayName: 'Bengal Organic Spinning Mill (SIMULATED)',
      orgType: 'MILL',
      countryCode: 'BD',
      publicRegionLabel: 'Narayanganj District',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-15T11:20:00.000Z',
    },
    {
      id: dyehouseOrgId,
      orgCode: 'MDW-SIM',
      legalName: 'Meghna Eco Dye Works Ltd. (SIMULATED)',
      displayName: 'Meghna Eco Dye Works (SIMULATED)',
      orgType: 'DYEHOUSE',
      countryCode: 'BD',
      publicRegionLabel: 'Savar Industrial Belt',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-14T16:10:00.000Z',
    },
  ];

  const facilities: FacilityRecord[] = [
    {
      id: facilityId1,
      organizationId: supplierOrgId,
      facilityCode: 'FAC-PTW-01',
      facilityName: 'Padma Cut-Make-Trim Unit 1',
      facilityType: 'GARMENT_FACTORY',
      countryCode: 'BD',
      publicRegionLabel: 'Gazipur District',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: updatedTime,
    },
    {
      id: facilityId2,
      organizationId: supplierOrgId,
      facilityCode: 'FAC-PTW-02',
      facilityName: 'Padma Finishing & Packing Hub',
      facilityType: 'FINISHING_UNIT',
      countryCode: 'BD',
      publicRegionLabel: 'Gazipur District',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-16T08:45:00.000Z',
    },
    {
      id: facilityId3,
      organizationId: millOrgId,
      facilityCode: 'FAC-BOSM-01',
      facilityName: 'Bengal Ring Spinning Plant A',
      facilityType: 'SPINNING_MILL',
      countryCode: 'BD',
      publicRegionLabel: 'Narayanganj District',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-15T11:20:00.000Z',
    },
    {
      id: facilityId4,
      organizationId: dyehouseOrgId,
      facilityCode: 'FAC-MDW-01',
      facilityName: 'Meghna Low-Water Dye House',
      facilityType: 'DYEING_HOUSE',
      countryCode: 'BD',
      publicRegionLabel: 'Savar Industrial Belt',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-14T16:10:00.000Z',
    },
  ];

  const productionLines: ProductionLineRecord[] = [
    {
      id: 'b1000000-0000-4000-8000-000000000001',
      facilityId: facilityId1,
      lineCode: 'LINE-CUT-01',
      lineName: 'Automated Fabric Cutting Line 1',
      processCapability: 'CUTTING',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: updatedTime,
    },
    {
      id: 'b1000000-0000-4000-8000-000000000002',
      facilityId: facilityId1,
      lineCode: 'LINE-SEW-02',
      lineName: 'Woven Garment Assembly Line 2',
      processCapability: 'CUT_MAKE_TRIM',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: updatedTime,
    },
    {
      id: 'b1000000-0000-4000-8000-000000000003',
      facilityId: facilityId3,
      lineCode: 'LINE-SPN-01',
      lineName: 'Organic Ring Spinning Frame 1',
      processCapability: 'RING_SPINNING',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-15T11:20:00.000Z',
    },
    {
      id: 'b1000000-0000-4000-8000-000000000004',
      facilityId: facilityId4,
      lineCode: 'LINE-DYE-01',
      lineName: 'Reactive Soft-Flow Dye Vat 1',
      processCapability: 'REACTIVE_DYEING',
      status: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-14T16:10:00.000Z',
    },
  ];

  const brandSupplierLinks: BrandSupplierLinkRecord[] = [
    {
      id: 'c1000000-0000-4000-8000-000000000001',
      brandId,
      supplierOrgId,
      tierLevel: 1,
      relationshipStatus: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: updatedTime,
    },
    {
      id: 'c1000000-0000-4000-8000-000000000002',
      brandId,
      supplierOrgId: dyehouseOrgId,
      tierLevel: 2,
      relationshipStatus: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-14T16:10:00.000Z',
    },
    {
      id: 'c1000000-0000-4000-8000-000000000003',
      brandId,
      supplierOrgId: millOrgId,
      tierLevel: 3,
      relationshipStatus: 'ACTIVE',
      createdAt: baseTime,
      updatedAt: '2026-02-15T11:20:00.000Z',
    },
  ];

  const lot1Id = 'd1000000-0000-4000-8000-000000000001';
  const lot2Id = 'd1000000-0000-4000-8000-000000000002';
  const lot3Id = 'd1000000-0000-4000-8000-000000000003';

  const lots: ProductionLotRecord[] = [
    {
      id: lot1Id,
      brandId,
      supplierOrgId: millOrgId,
      facilityId: facilityId3,
      productStyleId: null,
      lotCode: 'LOT-2026-YRN-001',
      lotKind: 'MATERIAL',
      materialType: 'GOTS Organic Combed Cotton Yarn (40s)',
      status: 'PARTIALLY_CONSUMED',
      allocationMethod: 'MASS',
      initialMassKg: 600,
      remainingMassKg: 350,
      initialPieceCount: null,
      remainingPieceCount: null,
      version: 2,
      createdAt: '2026-02-11T08:00:00.000Z',
      updatedAt: '2026-02-16T10:15:00.000Z',
    },
    {
      id: lot2Id,
      brandId,
      supplierOrgId: dyehouseOrgId,
      facilityId: facilityId4,
      productStyleId: null,
      lotCode: 'LOT-2026-FAB-002',
      lotKind: 'INTERMEDIATE',
      materialType: 'Natural Indigo Dyed Cotton Poplin',
      status: 'PARTIALLY_CONSUMED',
      allocationMethod: 'MASS',
      initialMassKg: 242,
      remainingMassKg: 82,
      initialPieceCount: null,
      remainingPieceCount: null,
      version: 2,
      createdAt: '2026-02-16T10:15:00.000Z',
      updatedAt: '2026-02-18T14:30:00.000Z',
    },
    {
      id: lot3Id,
      brandId,
      supplierOrgId,
      facilityId: facilityId1,
      productStyleId,
      lotCode: 'LOT-2026-GAR-003',
      lotKind: 'GARMENT',
      materialType: 'Handloom Cotton Tunic Batch',
      status: 'IN_PROCESS',
      allocationMethod: 'PIECE_COUNT',
      initialMassKg: 148,
      remainingMassKg: 148,
      initialPieceCount: 420,
      remainingPieceCount: 420,
      version: 1,
      createdAt: '2026-02-18T14:30:00.000Z',
      updatedAt: '2026-02-18T14:30:00.000Z',
    },
  ];

  const ev1Hash = sha256Hex('GENESIS|1|WASHING_DYEING|2026-02-16T10:15:00.000Z|250|242|8');
  const ev2Hash = sha256Hex(`${ev1Hash}|2|CUTTING|2026-02-18T14:30:00.000Z|160|148|12`);

  const processEvents: ProcessEventRecord[] = [
    {
      id: 'e1000000-0000-4000-8000-000000000001',
      brandId,
      facilityId: facilityId4,
      productionLineId: 'b1000000-0000-4000-8000-000000000004',
      processTypeCode: 'WASHING_DYEING',
      chainSequence: 1,
      occurredAt: '2026-02-16T10:15:00.000Z',
      totalInputMassKg: 250,
      totalOutputMassKg: 242,
      recordedLossMassKg: 8,
      massBalanceStatus: 'VALID',
      eventHash: ev1Hash,
      finalized: true,
      finalizedAt: '2026-02-16T10:16:00.000Z',
    },
    {
      id: 'e1000000-0000-4000-8000-000000000002',
      brandId,
      facilityId: facilityId1,
      productionLineId: 'b1000000-0000-4000-8000-000000000001',
      processTypeCode: 'CUTTING',
      chainSequence: 2,
      occurredAt: '2026-02-18T14:30:00.000Z',
      totalInputMassKg: 160,
      totalOutputMassKg: 148,
      recordedLossMassKg: 12,
      massBalanceStatus: 'VALID',
      eventHash: ev2Hash,
      finalized: true,
      finalizedAt: '2026-02-18T14:31:00.000Z',
    },
  ];

  return {
    organizations,
    facilities,
    productionLines,
    brandSupplierLinks,
    lots,
    processEvents,
  };
}

function parseBasicAuth(headerValue: string | undefined): { username: string; password: string } | null {
  if (!headerValue || !headerValue.startsWith('Basic ')) {
    return null;
  }
  try {
    const decoded = Buffer.from(headerValue.slice(6).trim(), 'base64').toString('utf8');
    const sepIdx = decoded.indexOf(':');
    if (sepIdx === -1) return null;
    const username = decoded.slice(0, sepIdx).trim();
    const password = decoded.slice(sepIdx + 1);
    if (!username || !password) return null;
    return { username, password };
  } catch {
    return null;
  }
}

function createApiRouter() {
  const router = express.Router();
  const store = createInitialStore();

  router.use(express.json());

  // Enforce HTTP Basic Authentication on all /api routes
  router.use((req: Request, res: Response, next: NextFunction) => {
    const creds = parseBasicAuth(req.headers.authorization);
    if (!creds) {
      res.status(401).json({
        status: 401,
        error: 'Unauthorized',
        message: 'Valid HTTP Basic Authentication credentials are required.',
      });
      return;
    }
    next();
  });

  // Organizations
  router.get('/party/organizations', (req: Request, res: Response) => {
    const orgType = typeof req.query.orgType === 'string' ? req.query.orgType.trim().toUpperCase() : '';
    const status = typeof req.query.status === 'string' ? req.query.status.trim().toUpperCase() : '';

    const filtered = store.organizations.filter((org) => {
      if (orgType && org.orgType.toUpperCase() !== orgType) return false;
      if (status && org.status.toUpperCase() !== status) return false;
      return true;
    });

    res.json(filtered);
  });

  router.get('/party/organizations/:organizationId', (req: Request, res: Response) => {
    const org = store.organizations.find((o) => o.id === req.params.organizationId);
    if (!org) {
      res.status(404).json({ status: 404, error: 'Not Found', message: 'Organization not found.' });
      return;
    }
    res.json(org);
  });

  router.post('/party/organizations', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const orgCode = String(body.orgCode ?? '').trim();
    const legalName = String(body.legalName ?? '').trim();
    const displayName = String(body.displayName ?? '').trim();
    const orgType = String(body.orgType ?? '').trim().toUpperCase();
    const countryCode = String(body.countryCode ?? '').trim().toUpperCase();
    const publicRegionLabel = String(body.publicRegionLabel ?? '').trim();
    const status = String(body.status ?? 'ACTIVE').trim().toUpperCase();

    if (!orgCode || !legalName || !displayName || !orgType || !countryCode) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'orgCode, legalName, displayName, orgType, and countryCode are required.',
      });
      return;
    }

    if (store.organizations.some((o) => o.orgCode.toLowerCase() === orgCode.toLowerCase())) {
      res.status(409).json({
        status: 409,
        error: 'Conflict',
        message: `Organization with code "${orgCode}" already exists.`,
      });
      return;
    }

    const now = new Date().toISOString();
    const created: OrganizationRecord = {
      id: crypto.randomUUID(),
      orgCode,
      legalName,
      displayName,
      orgType,
      countryCode,
      publicRegionLabel,
      status,
      createdAt: now,
      updatedAt: now,
    };

    store.organizations.push(created);
    res.status(201).json(created);
  });

  router.put('/party/organizations/:organizationId', (req: Request, res: Response) => {
    const org = store.organizations.find((o) => o.id === req.params.organizationId);
    if (!org) {
      res.status(404).json({ status: 404, error: 'Not Found', message: 'Organization not found.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    if (typeof body.legalName === 'string' && body.legalName.trim()) {
      org.legalName = body.legalName.trim();
    }
    if (typeof body.displayName === 'string' && body.displayName.trim()) {
      org.displayName = body.displayName.trim();
    }
    if (typeof body.countryCode === 'string' && body.countryCode.trim()) {
      org.countryCode = body.countryCode.trim().toUpperCase();
    }
    if (typeof body.publicRegionLabel === 'string') {
      org.publicRegionLabel = body.publicRegionLabel.trim();
    }
    if (typeof body.status === 'string' && body.status.trim()) {
      org.status = body.status.trim().toUpperCase();
    }
    org.updatedAt = new Date().toISOString();

    res.json(org);
  });

  // Facilities
  router.get('/party/organizations/:organizationId/facilities', (req: Request, res: Response) => {
    const status = typeof req.query.status === 'string' ? req.query.status.trim().toUpperCase() : '';
    const filtered = store.facilities.filter((f) => {
      if (f.organizationId !== req.params.organizationId) return false;
      if (status && f.status.toUpperCase() !== status) return false;
      return true;
    });
    res.json(filtered);
  });

  router.get('/party/facilities/:facilityId', (req: Request, res: Response) => {
    const facility = store.facilities.find((f) => f.id === req.params.facilityId);
    if (!facility) {
      res.status(404).json({ status: 404, error: 'Not Found', message: 'Facility not found.' });
      return;
    }
    res.json(facility);
  });

  router.post('/party/organizations/:organizationId/facilities', (req: Request, res: Response) => {
    const orgExists = store.organizations.some((o) => o.id === req.params.organizationId);
    if (!orgExists) {
      res.status(404).json({ status: 404, error: 'Not Found', message: 'Parent organization not found.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const facilityCode = String(body.facilityCode ?? '').trim();
    const facilityName = String(body.facilityName ?? '').trim();
    const facilityType = String(body.facilityType ?? '').trim().toUpperCase();
    const countryCode = String(body.countryCode ?? '').trim().toUpperCase();
    const publicRegionLabel = String(body.publicRegionLabel ?? '').trim();
    const status = String(body.status ?? 'ACTIVE').trim().toUpperCase();

    if (!facilityCode || !facilityName || !facilityType || !countryCode) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'facilityCode, facilityName, facilityType, and countryCode are required.',
      });
      return;
    }

    if (store.facilities.some((f) => f.facilityCode.toLowerCase() === facilityCode.toLowerCase())) {
      res.status(409).json({
        status: 409,
        error: 'Conflict',
        message: `Facility with code "${facilityCode}" already exists.`,
      });
      return;
    }

    const now = new Date().toISOString();
    const created: FacilityRecord = {
      id: crypto.randomUUID(),
      organizationId: String(req.params.organizationId),
      facilityCode,
      facilityName,
      facilityType,
      countryCode,
      publicRegionLabel,
      status,
      createdAt: now,
      updatedAt: now,
    };

    store.facilities.push(created);
    res.status(201).json(created);
  });

  // Production Lines
  router.get('/party/facilities/:facilityId/production-lines', (req: Request, res: Response) => {
    const status = typeof req.query.status === 'string' ? req.query.status.trim().toUpperCase() : '';
    const filtered = store.productionLines.filter((line) => {
      if (line.facilityId !== req.params.facilityId) return false;
      if (status && line.status.toUpperCase() !== status) return false;
      return true;
    });
    res.json(filtered);
  });

  router.get('/party/production-lines/:productionLineId', (req: Request, res: Response) => {
    const line = store.productionLines.find((l) => l.id === req.params.productionLineId);
    if (!line) {
      res.status(404).json({ status: 404, error: 'Not Found', message: 'Production line not found.' });
      return;
    }
    res.json(line);
  });

  router.post('/party/facilities/:facilityId/production-lines', (req: Request, res: Response) => {
    const facilityExists = store.facilities.some((f) => f.id === req.params.facilityId);
    if (!facilityExists) {
      res.status(404).json({ status: 404, error: 'Not Found', message: 'Facility not found.' });
      return;
    }

    const body = (req.body ?? {}) as Record<string, unknown>;
    const lineCode = String(body.lineCode ?? '').trim();
    const lineName = String(body.lineName ?? '').trim();
    const processCapability = String(body.processCapability ?? '').trim();
    const status = String(body.status ?? 'ACTIVE').trim().toUpperCase();

    if (!lineCode || !lineName || !processCapability) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'lineCode, lineName, and processCapability are required.',
      });
      return;
    }

    const now = new Date().toISOString();
    const created: ProductionLineRecord = {
      id: crypto.randomUUID(),
      facilityId: String(req.params.facilityId),
      lineCode,
      lineName,
      processCapability,
      status,
      createdAt: now,
      updatedAt: now,
    };

    store.productionLines.push(created);
    res.status(201).json(created);
  });

  // Brand-Supplier Links
  router.get('/party/brand-supplier-links', (req: Request, res: Response) => {
    const brandId = typeof req.query.brandId === 'string' ? req.query.brandId.trim() : '';
    const supplierOrgId =
      typeof req.query.supplierOrgId === 'string' ? req.query.supplierOrgId.trim() : '';
    const relationshipStatus =
      typeof req.query.relationshipStatus === 'string'
        ? req.query.relationshipStatus.trim().toUpperCase()
        : '';

    const filtered = store.brandSupplierLinks.filter((link) => {
      if (brandId && link.brandId !== brandId) return false;
      if (supplierOrgId && link.supplierOrgId !== supplierOrgId) return false;
      if (relationshipStatus && link.relationshipStatus.toUpperCase() !== relationshipStatus) {
        return false;
      }
      return true;
    });

    res.json(filtered);
  });

  router.get('/party/brand-supplier-links/:linkId', (req: Request, res: Response) => {
    const link = store.brandSupplierLinks.find((l) => l.id === req.params.linkId);
    if (!link) {
      res.status(404).json({
        status: 404,
        error: 'Not Found',
        message: 'Brand-supplier relationship not found.',
      });
      return;
    }
    res.json(link);
  });

  router.post('/party/brand-supplier-links', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const brandId = String(body.brandId ?? '').trim();
    const supplierOrgId = String(body.supplierOrgId ?? '').trim();
    const tierLevel = Number(body.tierLevel);
    const relationshipStatus = String(body.relationshipStatus ?? 'ACTIVE').trim().toUpperCase();

    if (!brandId || !supplierOrgId || !Number.isInteger(tierLevel) || tierLevel < 1) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'brandId, supplierOrgId, and a positive integer tierLevel are required.',
      });
      return;
    }

    const now = new Date().toISOString();
    const created: BrandSupplierLinkRecord = {
      id: crypto.randomUUID(),
      brandId,
      supplierOrgId,
      tierLevel,
      relationshipStatus,
      createdAt: now,
      updatedAt: now,
    };

    store.brandSupplierLinks.push(created);
    res.status(201).json(created);
  });

  // Production Lots
  router.get('/lots', (req: Request, res: Response) => {
    const brandId = typeof req.query.brandId === 'string' ? req.query.brandId.trim() : '';
    if (!brandId) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'Query parameter brandId is required.',
      });
      return;
    }

    const filtered = store.lots.filter((lot) => lot.brandId === brandId);
    res.json(filtered);
  });

  router.get('/lots/:lotId', (req: Request, res: Response) => {
    const brandId = typeof req.query.brandId === 'string' ? req.query.brandId.trim() : '';
    const lot = store.lots.find(
      (l) => l.id === req.params.lotId && (!brandId || l.brandId === brandId)
    );
    if (!lot) {
      res.status(404).json({ status: 404, error: 'Not Found', message: 'Production lot not found.' });
      return;
    }
    res.json(lot);
  });

  router.post('/lots', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const brandId = String(body.brandId ?? '').trim();
    const supplierOrgId = String(body.supplierOrgId ?? '').trim();
    const facilityId = String(body.facilityId ?? '').trim();
    const productStyleId = body.productStyleId ? String(body.productStyleId).trim() : null;
    const lotCode = String(body.lotCode ?? '').trim();
    const lotKind = String(body.lotKind ?? 'MATERIAL').trim().toUpperCase();
    const materialType = String(body.materialType ?? '').trim();
    const allocationMethod = String(body.allocationMethod ?? 'MASS').trim().toUpperCase();
    const initialMassKg =
      body.initialMassKg !== undefined && body.initialMassKg !== null
        ? Number(body.initialMassKg)
        : null;
    const initialPieceCount =
      body.initialPieceCount !== undefined && body.initialPieceCount !== null
        ? Number(body.initialPieceCount)
        : null;

    if (!brandId || !supplierOrgId || !facilityId || !lotCode || !materialType) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'brandId, supplierOrgId, facilityId, lotCode, and materialType are required.',
      });
      return;
    }

    if (store.lots.some((l) => l.lotCode.toLowerCase() === lotCode.toLowerCase())) {
      res.status(409).json({
        status: 409,
        error: 'Conflict',
        message: `Production lot with code "${lotCode}" already exists.`,
      });
      return;
    }

    const now = new Date().toISOString();
    const created: ProductionLotRecord = {
      id: crypto.randomUUID(),
      brandId,
      supplierOrgId,
      facilityId,
      productStyleId,
      lotCode,
      lotKind,
      materialType,
      status: 'CREATED',
      allocationMethod,
      initialMassKg,
      remainingMassKg: initialMassKg,
      initialPieceCount,
      remainingPieceCount: initialPieceCount,
      version: 1,
      createdAt: now,
      updatedAt: now,
    };

    store.lots.push(created);
    res.status(201).json(created);
  });

  // Traceability Events
  router.get('/traceability/events', (req: Request, res: Response) => {
    const brandId = typeof req.query.brandId === 'string' ? req.query.brandId.trim() : '';
    const events = store.processEvents
      .filter((ev) => !brandId || ev.brandId === brandId)
      .slice()
      .sort((a, b) => b.chainSequence - a.chainSequence);
    res.json(events);
  });

  router.post('/traceability/events', (req: Request, res: Response) => {
    const body = (req.body ?? {}) as Record<string, unknown>;
    const brandId = String(body.brandId ?? '').trim();
    const facilityId = String(body.facilityId ?? '').trim();
    const productionLineId = body.productionLineId ? String(body.productionLineId).trim() : null;
    const processTypeCode = String(body.processTypeCode ?? '').trim().toUpperCase();
    const occurredAt = String(body.occurredAt ?? new Date().toISOString());
    const recordedLossMassKg = Number(body.recordedLossMassKg ?? 0);
    const participations = Array.isArray(body.participations)
      ? (body.participations as Array<Record<string, unknown>>)
      : [];

    if (!brandId || !facilityId || !processTypeCode || participations.length < 2) {
      res.status(400).json({
        status: 400,
        error: 'Bad Request',
        message: 'brandId, facilityId, processTypeCode, and input/output participations are required.',
      });
      return;
    }

    let totalInputMassKg = 0;
    let totalOutputMassKg = 0;

    for (const part of participations) {
      const direction = String(part.direction ?? '').toUpperCase();
      const massKg = Number(part.massKg ?? 0);
      if (direction === 'INPUT') {
        totalInputMassKg += massKg;
      } else if (direction === 'OUTPUT') {
        totalOutputMassKg += massKg;
      }
    }

    const now = new Date().toISOString();

    for (const part of participations) {
      const lotId = String(part.lotId ?? '');
      const direction = String(part.direction ?? '').toUpperCase();
      const massKg = Number(part.massKg ?? 0);
      const lot = store.lots.find((l) => l.id === lotId);
      if (lot && direction === 'INPUT' && lot.remainingMassKg !== null) {
        const nextRemaining = Math.max(0, Number((lot.remainingMassKg - massKg).toFixed(4)));
        lot.remainingMassKg = nextRemaining;
        lot.status = nextRemaining <= 0.0001 ? 'CONSUMED' : 'PARTIALLY_CONSUMED';
        lot.version += 1;
        lot.updatedAt = now;
      } else if (lot && direction === 'OUTPUT') {
        lot.status = 'IN_PROCESS';
        lot.version += 1;
        lot.updatedAt = now;
      }
    }

    const brandEvents = store.processEvents
      .filter((e) => e.brandId === brandId)
      .sort((a, b) => a.chainSequence - b.chainSequence);
    const prevEvent = brandEvents[brandEvents.length - 1];
    const chainSequence = (prevEvent?.chainSequence ?? 0) + 1;
    const prevHash = prevEvent?.eventHash ?? 'GENESIS';

    const discrepancy = Math.abs(totalInputMassKg - (totalOutputMassKg + recordedLossMassKg));
    const massBalanceStatus = discrepancy <= 0.001 ? 'VALID' : 'FLAGGED';

    const eventHash = sha256Hex(
      `${prevHash}|${chainSequence}|${processTypeCode}|${occurredAt}|${totalInputMassKg}|${totalOutputMassKg}|${recordedLossMassKg}`
    );

    const created: ProcessEventRecord = {
      id: crypto.randomUUID(),
      brandId,
      facilityId,
      productionLineId,
      processTypeCode,
      chainSequence,
      occurredAt,
      totalInputMassKg,
      totalOutputMassKg,
      recordedLossMassKg,
      massBalanceStatus,
      eventHash,
      finalized: true,
      finalizedAt: now,
    };

    store.processEvents.push(created);
    res.status(201).json(created);
  });

  router.use((_req: Request, res: Response) => {
    res.status(404).json({
      status: 404,
      error: 'Not Found',
      message: 'ThreadTrace API endpoint not found.',
    });
  });

  return router;
}

function createExternalProxyMiddleware(targetOrigin: string) {
  const targetUrl = new URL(targetOrigin);
  const transport = targetUrl.protocol === 'https:' ? https : http;

  return (req: Request, res: Response) => {
    const forwardPath = `/api${req.url || ''}`;
    const forwardHeaders: http.OutgoingHttpHeaders = {
      ...req.headers,
      host: targetUrl.host,
    };
    delete forwardHeaders.connection;

    const proxyReq = transport.request(
      {
        hostname: targetUrl.hostname,
        port: targetUrl.port || (targetUrl.protocol === 'https:' ? 443 : 80),
        path: forwardPath,
        method: req.method,
        headers: forwardHeaders,
      },
      (proxyRes) => {
        if (res.headersSent || res.writableEnded) {
          proxyRes.resume();
          return;
        }
        res.writeHead(proxyRes.statusCode || 502, proxyRes.headers);
        proxyRes.pipe(res);
      }
    );

    proxyReq.on('error', () => {
      if (!res.headersSent && !res.writableEnded) {
        res.status(503).json({
          status: 503,
          error: 'Backend Unavailable',
          message: `Unable to reach ThreadTrace backend at ${targetOrigin}.`,
        });
      }
    });

    req.pipe(proxyReq);
  };
}

async function startServer() {
  const app = express();

  if (EXTERNAL_API_TARGET) {
    app.use('/api', createExternalProxyMiddleware(EXTERNAL_API_TARGET));
  } else {
    app.use('/api', createApiRouter());
  }

  const distDir = path.resolve(__dirname, 'dist');
  const isProduction = process.env.NODE_ENV === 'production' && fs.existsSync(distDir);

  if (isProduction) {
    app.use(express.static(distDir));
    app.get('*', (_req: Request, res: Response) => {
      res.sendFile(path.join(distDir, 'index.html'));
    });
  } else {
    const vite = await createViteServer({
      server: {
        middlewareMode: true,
      },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  app.listen(PORT, HOST, () => {
    console.log(`ThreadTrace server listening on http://${HOST}:${PORT}`);
  });
}

startServer().catch((err) => {
  console.error('Failed to start ThreadTrace server:', err);
  process.exit(1);
});
