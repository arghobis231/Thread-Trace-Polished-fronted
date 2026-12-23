import { apiRequest, buildQueryString } from './client';
import type {
  BrandSupplierLink,
  BrandSupplierLinkFilterParams,
  CreateBrandSupplierLinkRequest,
} from '../types/api';

function unwrapList<T>(payload: T[] | { content?: T[] } | null | undefined): T[] {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.content)) return payload.content;
  return [];
}

export const supplierRelationshipsApi = {
  async list(
    filters: BrandSupplierLinkFilterParams = {},
    signal?: AbortSignal
  ): Promise<BrandSupplierLink[]> {
    const qs = buildQueryString({
      brandId: filters.brandId,
      supplierOrgId: filters.supplierOrgId,
      relationshipStatus: filters.relationshipStatus,
    });
    const data = await apiRequest<BrandSupplierLink[] | { content?: BrandSupplierLink[] }>(
      `/api/party/brand-supplier-links${qs}`,
      { signal }
    );
    return unwrapList(data);
  },

  async getById(linkId: string, signal?: AbortSignal): Promise<BrandSupplierLink> {
    return apiRequest<BrandSupplierLink>(
      `/api/party/brand-supplier-links/${encodeURIComponent(linkId)}`,
      { signal }
    );
  },

  async create(payload: CreateBrandSupplierLinkRequest): Promise<BrandSupplierLink> {
    return apiRequest<BrandSupplierLink>('/api/party/brand-supplier-links', {
      method: 'POST',
      body: payload,
    });
  },
};
