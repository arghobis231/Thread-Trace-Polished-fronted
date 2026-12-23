import { apiRequest, buildQueryString } from './client';
import type { CreateFacilityRequest, Facility, FacilityFilterParams } from '../types/api';

function unwrapList<T>(payload: T[] | { content?: T[] } | null | undefined): T[] {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.content)) return payload.content;
  return [];
}

export const facilitiesApi = {
  async listByOrganization(
    organizationId: string,
    filters: FacilityFilterParams = {},
    signal?: AbortSignal
  ): Promise<Facility[]> {
    const qs = buildQueryString({ status: filters.status });
    const data = await apiRequest<Facility[] | { content?: Facility[] }>(
      `/api/party/organizations/${encodeURIComponent(organizationId)}/facilities${qs}`,
      { signal }
    );
    return unwrapList(data);
  },

  async getById(facilityId: string, signal?: AbortSignal): Promise<Facility> {
    return apiRequest<Facility>(`/api/party/facilities/${encodeURIComponent(facilityId)}`, {
      signal,
    });
  },

  async create(organizationId: string, payload: CreateFacilityRequest): Promise<Facility> {
    return apiRequest<Facility>(
      `/api/party/organizations/${encodeURIComponent(organizationId)}/facilities`,
      {
        method: 'POST',
        body: payload,
      }
    );
  },
};
