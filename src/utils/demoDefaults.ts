export const DEMO_DEFAULTS = {
  brandId: 'a1000000-0000-4000-8000-000000000001',
  brandLabel: 'Aarong (DEMO ONLY)',
  supplierOrgId: 'a1000000-0000-4000-8000-000000000002',
  supplierLabel: 'Padma Textile Works (SIMULATED)',
  facilityId: 'a1000000-0000-4000-8000-000000000003',
  productStyleId: 'a1000000-0000-4000-8000-000000000005',
  defaultUsername: 'auditor',
} as const;

export const COMMON_ORG_TYPES = [
  'BRAND',
  'SUPPLIER',
  'MANUFACTURER',
  'MILL',
  'DYEHOUSE',
  'AUDITOR',
] as const;

export const COMMON_PARTY_STATUSES = [
  'ACTIVE',
  'INACTIVE',
  'SUSPENDED',
  'PENDING',
] as const;

export const COMMON_FACILITY_TYPES = [
  'SPINNING_MILL',
  'WEAVING_MILL',
  'DYEING_HOUSE',
  'CUT_MAKE_TRIM',
  'GARMENT_FACTORY',
  'FINISHING_UNIT',
  'WAREHOUSE',
] as const;
