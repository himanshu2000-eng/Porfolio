import { provideHttpClient } from '@angular/common/http';
import { HttpTestingController, provideHttpClientTesting } from '@angular/common/http/testing';
import { TestBed } from '@angular/core/testing';
import { ApiService } from './api.service';

describe('ApiService', () => {
  it('requests the versioned health endpoint', () => {
    TestBed.configureTestingModule({
      providers: [provideHttpClient(), provideHttpClientTesting()],
    });
    const service = TestBed.inject(ApiService);
    const http = TestBed.inject(HttpTestingController);
    let status: string | undefined;

    service.health().subscribe((result) => {
      status = result.status;
    });
    http.expectOne('/api/v1/health').flush({ status: 'ok' });
    http.verify();
    expect(status).toBe('ok');
  });
});
