import { HttpErrorResponse } from '@angular/common/http';
import { normalizeApiError } from './api-error';

describe('normalizeApiError', () => {
  it('preserves the backend request identifier', () => {
    const result = normalizeApiError(
      new HttpErrorResponse({
        status: 503,
        error: {
          error: { code: 'http_error', message: 'Database unavailable', request_id: 'abc' },
        },
      }),
    );
    expect(result).toEqual({
      status: 503,
      code: 'http_error',
      message: 'Database unavailable',
      requestId: 'abc',
    });
  });

  it('uses a safe message for network failure', () => {
    const result = normalizeApiError(new HttpErrorResponse({ status: 0 }));
    expect(result.code).toBe('network_error');
    expect(result.message).toBe('Connection unavailable');
  });
});
