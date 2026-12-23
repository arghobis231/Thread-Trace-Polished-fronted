
export enum LotKind {
  MATERIAL = 'MATERIAL',
  INTERMEDIATE = 'INTERMEDIATE',
  GARMENT = 'GARMENT',
}

export enum AllocationMethod {
  MASS = 'MASS',
  PIECE_COUNT = 'PIECE_COUNT',
}

export enum LotStatus {
  CREATED = 'CREATED',
  IN_PROCESS = 'IN_PROCESS',
  PARTIALLY_CONSUMED = 'PARTIALLY_CONSUMED',
  CONSUMED = 'CONSUMED',
  QUARANTINED = 'QUARANTINED',
  COMPLETED = 'COMPLETED',
  RECALLED = 'RECALLED',
  ARCHIVED = 'ARCHIVED',
}

export interface Organization {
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

export interface CreateOrganizationRequest {
  orgCode: string;
  legalName: string;
  displayName: string;
  orgType: string;
  countryCode: string;
  publicRegionLabel: string;
  status: string;
}

export interface UpdateOrganizationRequest {
  legalName: string;
  displayName: string;
  countryCode: string;
  publicRegionLabel: string;
  status: string;
}

export interface OrganizationFilterParams {
  orgType?: string;
  status?: string;
}

export interface Facility {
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

export interface CreateFacilityRequest {
  facilityCode: string;
  facilityName: string;
  facilityType: string;
  countryCode: string;
  publicRegionLabel: string;
  status: string;
}

export interface FacilityFilterParams {
  status?: string;
}

export interface ProductionLine {
  id: string;
  facilityId?: string;
  lineCode: string;
  lineName: string;
  processCapability: string;
  status: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductionLineRequest {
  lineCode: string;
  lineName: string;
  processCapability: string;
  status: string;
}

export interface ProductionLineFilterParams {
  status?: string;
}

export interface BrandSupplierLink {
  id: string;
  brandId: string;
  supplierOrgId: string;
  tierLevel: number | string;
  relationshipStatus: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateBrandSupplierLinkRequest {
  brandId: string;
  supplierOrgId: string;
  tierLevel: number;
  relationshipStatus: string;
}

export interface BrandSupplierLinkFilterParams {
  brandId?: string;
  supplierOrgId?: string;
  relationshipStatus?: string;
}

export interface ProductionLot {
  id: string;
  brandId: string;
  supplierOrgId: string;
  facilityId: string;
  productStyleId: string | null;
  lotCode: string;
  lotKind: LotKind | string;
  materialType: string;
  status: LotStatus | string;
  allocationMethod: AllocationMethod | string;
  initialMassKg: number | null;
  remainingMassKg: number | null;
  initialPieceCount: number | null;
  remainingPieceCount: number | null;
  version: number;
  createdAt: string;
  updatedAt: string;
}

export interface CreateProductionLotRequest {
  brandId: string;
  supplierOrgId: string;
  facilityId: string;
  productStyleId: string | null;
  lotCode: string;
  lotKind: LotKind;
  materialType: string;
  allocationMethod: AllocationMethod;
  initialMassKg?: number;
  initialPieceCount?: number;
}
export interface ProcessEvent {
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

export interface CreateProcessEventRequest {
  brandId: string;
  facilityId: string;
  productionLineId?: string | null;
  processTypeCode: string;
  occurredAt: string;
  recordedLossMassKg?: number | null;
  payload?: Record<string, unknown>;
  participations: {
    lotId: string;
    direction: 'INPUT' | 'OUTPUT';
    massKg: number;
    pieceCount?: number | null;
  }[];
}