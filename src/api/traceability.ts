import { apiRequest, buildQueryString } from './client';
import type { CreateProcessEventRequest, ProcessEvent } from '../types/api';

export const traceabilityApi = {
  async listEvents(brandId: string, signal?: AbortSignal): Promise<ProcessEvent[]> {
    const qs = buildQueryString({ brandId });
    return apiRequest<ProcessEvent[]>(`/api/traceability/events${qs}`, { signal });
  },

  async createEvent(payload: CreateProcessEventRequest): Promise<ProcessEvent> {
    return apiRequest<ProcessEvent>('/api/traceability/events', {
      method: 'POST',
      body: payload,
    });
  },
};