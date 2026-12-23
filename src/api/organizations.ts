import { apiRequest, buildQueryString } from './client';
import type {
  CreateOrganizationRequest,
  Organization,
  OrganizationFilterParams,
  UpdateOrganizationRequest,
} from '../types/api';

function unwrapList<T>(payload: T[] | { content?: T[] } | null | undefined): T[] {
  if (Array.isArray(payload)) return payload;
  if (payload && Array.isArray(payload.content)) return payload.content;
  return [];
}

export const organizationsApi = {
  async list(filters: OrganizationFilterParams = {}, signal?: AbortSignal): Promise<Organization[]> {
    const qs = buildQueryString({
      orgType: filters.orgType,
      status: filters.status,
    });
    const data = await apiRequest<Organization[] | { content?: Organization[] }>(
      `/api/party/organizations${qs}`,
      { signal }
    );
    return unwrapList(data);
  },

  async getById(organizationId: string, signal?: AbortSignal): Promise<Organization> {
    return apiRequest<Organization>(
      `/api/party/organizations/${encodeURIComponent(organizationId)}`,
      { signal }
    );
  },

  async create(payload: CreateOrganizationRequest): Promise<Organization> {
    return apiRequest<Organization>('/api/party/organizations', {
      method: 'POST',
      body: payload,
    });
  },

  async update(organizationId: string, payload: UpdateOrganizationRequest): Promise<Organization> {
    return apiRequest<Organization>(
      `/api/party/organizations/${encodeURIComponent(organizationId)}`,
      {
        method: 'PUT',
        body: payload,
      }
    );
  },
};
