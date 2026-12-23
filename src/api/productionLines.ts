import { apiRequest, buildQueryString } from './client';
import type {
  CreateProductionLineRequest,
  ProductionLine,
  ProductionLineFilterParams,
} from '../types/api';

function unwrapList<T>(payload: T[] | { content?: T[] } | null | undefined): T[] {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.content)) return payload.content;
  return [];
}

export const productionLinesApi = {
  async listByFacility(
    facilityId: string,
    filters: ProductionLineFilterParams = {},
    signal?: AbortSignal
  ): Promise<ProductionLine[]> {
    const qs = buildQueryString({ status: filters.status });
    const data = await apiRequest<ProductionLine[] | { content?: ProductionLine[] }>(
      `/api/party/facilities/${encodeURIComponent(facilityId)}/production-lines${qs}`,
      { signal }
    );
    return unwrapList(data);
  },

  async getById(productionLineId: string, signal?: AbortSignal): Promise<ProductionLine> {
    return apiRequest<ProductionLine>(
      `/api/party/production-lines/${encodeURIComponent(productionLineId)}`,
      { signal }
    );
  },

  async create(facilityId: string, payload: CreateProductionLineRequest): Promise<ProductionLine> {
    return apiRequest<ProductionLine>(
      `/api/party/facilities/${encodeURIComponent(facilityId)}/production-lines`,
      {
        method: 'POST',
        body: payload,
      }
    );
  },
};
