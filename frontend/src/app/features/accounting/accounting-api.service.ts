import { HttpClient } from '@angular/common/http';
import { inject, Injectable } from '@angular/core';
import { Observable } from 'rxjs';
import { environment } from '../../../environments/environment';

export type DocumentKind = 'invoice' | 'bill';
export interface Account {
  code: string;
  name: string;
  type: string;
}
export interface AccountingDocument {
  id: number;
  kind: DocumentKind;
  counterparty: string;
  amount: string;
  state: 'draft' | 'confirmed';
  paid: string;
  outstanding: string;
  payment_status: string;
}
export interface Allocation {
  document_id: number;
  amount: string;
}
export interface Payment {
  id: number;
  kind: DocumentKind;
  amount: string;
  allocations: Allocation[];
}
export interface JournalLine {
  account: string;
  debit: string;
  credit: string;
}
export interface JournalEntry {
  id: number;
  source: string;
  debit_total: string;
  credit_total: string;
  lines: JournalLine[];
}
export interface TrialRow extends Account {
  debit: string;
  credit: string;
}
export interface AccountingState {
  currency: 'INR';
  educational: true;
  accounts: Account[];
  counterparties: Record<DocumentKind, string[]>;
  documents: AccountingDocument[];
  payments: Payment[];
  journal: JournalEntry[];
  trial_balance: TrialRow[];
  trial_totals: { debit: string; credit: string };
  profit_loss: { revenue: string; expenses: string; net: string };
  receivable: string;
  payable: string;
}

@Injectable({ providedIn: 'root' })
export class AccountingApiService {
  private readonly http = inject(HttpClient);
  private readonly base = `${environment.apiBaseUrl}/accounting`;
  start(): Observable<AccountingState> {
    return this.http.post<AccountingState>(`${this.base}/session`, {}, { withCredentials: true });
  }
  state(): Observable<AccountingState> {
    return this.http.get<AccountingState>(`${this.base}/state`, { withCredentials: true });
  }
  reset(): Observable<AccountingState> {
    return this.http.post<AccountingState>(`${this.base}/reset`, {}, { withCredentials: true });
  }
  scenario(name: 'partial' | 'reconciliation'): Observable<AccountingState> {
    return this.http.post<AccountingState>(
      `${this.base}/scenarios/${name}`,
      {},
      { withCredentials: true },
    );
  }
  create(kind: DocumentKind, counterparty: string, amount: string): Observable<AccountingState> {
    return this.http.post<AccountingState>(
      `${this.base}/documents`,
      { kind, counterparty, amount },
      { withCredentials: true },
    );
  }
  confirm(id: number): Observable<AccountingState> {
    return this.http.post<AccountingState>(
      `${this.base}/documents/${id}/confirm`,
      {},
      { withCredentials: true },
    );
  }
  pay(kind: DocumentKind, allocations: Allocation[]): Observable<AccountingState> {
    return this.http.post<AccountingState>(
      `${this.base}/payments`,
      { kind, allocations },
      { withCredentials: true },
    );
  }
}
