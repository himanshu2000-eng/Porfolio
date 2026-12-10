import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export interface StatusResponse {
  status: 'ok' | 'ready';
}

@Injectable({ providedIn: 'root' })
export class ApiService {
  private readonly http = inject(HttpClient);

  health(): Observable<StatusResponse> {
    return this.http.get<StatusResponse>(`${environment.apiBaseUrl}/health`);
  }

  readiness(): Observable<StatusResponse> {
    return this.http.get<StatusResponse>(`${environment.apiBaseUrl}/ready`);
  }
}
