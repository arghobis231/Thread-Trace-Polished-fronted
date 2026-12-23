import { apiRequest, buildQueryString } from './client';
import type { CreateProductionLotRequest, ProductionLot } from '../types/api';

function unwrapList<T>(payload: T[] | { content?: T[] } | null | undefined): T[] {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.content)) return payload.content;
  return [];
}

export const lotsApi = {
  async listByBrand(brandId: string, signal?: AbortSignal): Promise<ProductionLot[]> {
    const qs = buildQueryString({ brandId });
    const data = await apiRequest<ProductionLot[] | { content?: ProductionLot[] }>(
      `/api/lots${qs}`,
      { signal }
    );
    return unwrapList(data);
  },

  async getById(lotId: string, brandId: string, signal?: AbortSignal): Promise<ProductionLot> {
    const qs = buildQueryString({ brandId });
    return apiRequest<ProductionLot>(`/api/lots/${encodeURIComponent(lotId)}${qs}`, { signal });
  },

  async create(payload: CreateProductionLotRequest): Promise<ProductionLot> {
    return apiRequest<ProductionLot>('/api/lots', {
      method: 'POST',
      body: payload,
    });
  },
};
