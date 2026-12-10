import { HttpErrorResponse } from '@angular/common/http';

export interface ApiError {
  code: string;
  message: string;
  requestId?: string;
  status: number;
}

interface ErrorBody {
  error?: { code?: string; message?: string; request_id?: string };
}

export function normalizeApiError(response: HttpErrorResponse): ApiError {
  const body = response.error as ErrorBody | null;
  const details = body && typeof body === 'object' ? body.error : undefined;
  return {
    code: details?.code ?? (response.status === 0 ? 'network_error' : 'request_failed'),
    message:
      details?.message ?? (response.status === 0 ? 'Connection unavailable' : 'Request failed'),
    requestId: details?.request_id,
    status: response.status,
  };
}
