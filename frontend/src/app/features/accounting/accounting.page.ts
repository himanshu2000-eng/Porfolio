import {
  ChangeDetectionStrategy,
  Component,
  OnInit,
  computed,
  inject,
  signal,
} from '@angular/core';
import { Observable, firstValueFrom } from 'rxjs';
import { RouterLink } from '@angular/router';
import {
  AccountingApiService,
  AccountingState,
  Allocation,
  DocumentKind,
} from './accounting-api.service';
import { ApiError } from '../../core/http/api-error';
import { ButtonDirective } from '../../shared/ui/button.directive';
import { FieldDirective } from '../../shared/ui/field.directive';

interface Exchange {
  method: string;
  path: string;
  request: unknown;
  response: unknown;
  status: string;
}

@Component({
  selector: 'app-accounting-page',
  imports: [RouterLink, ButtonDirective, FieldDirective],
  template: `
    <main id="main" class="accounting container">
      <nav aria-label="Breadcrumb"><a routerLink="/lab">← Engineering Lab</a></nav>
      <header class="accounting__hero">
        <p class="eyebrow">ENGINEERING LAB / ACCOUNTING ENGINE</p>
        <h1>Follow the money.</h1>
        <p>
          Create synthetic invoices and bills, post them, allocate payments, and inspect the
          double-entry ledger.
        </p>
        <div class="accounting__notice" role="note">
          <strong>Educational demonstration · synthetic data only.</strong> This is not certified
          accounting software and is not connected to any professional ERP or customer system.
          Amounts are in INR.
        </div>
      </header>

      @if (error(); as message) {
        <p class="accounting__error" role="alert">{{ message }}</p>
      }
      @if (busy()) {
        <p role="status">Updating demonstration…</p>
      }
      @if (state(); as ledger) {
        <div class="accounting__toolbar">
          <div>
            <button
              appButton
              variant="outline"
              type="button"
              [disabled]="busy()"
              (click)="loadScenario('partial')"
            >
              Load partial payment
            </button>
            <button
              appButton
              variant="outline"
              type="button"
              [disabled]="busy()"
              (click)="loadScenario('reconciliation')"
            >
              Load reconciliation
            </button>
          </div>
          <button appButton variant="text" type="button" [disabled]="busy()" (click)="reset()">
            Reset demo
          </button>
        </div>
        <section class="accounting__section" aria-labelledby="create-title">
          <div class="accounting__section-head">
            <p class="eyebrow">01 / DOCUMENTS</p>
            <h2 id="create-title">Create a document</h2>
          </div>
          <form class="accounting__form" (submit)="create($event)">
            <label
              >Type<select appField [value]="kind()" (change)="setKind($event)">
                <option value="invoice">Customer invoice</option>
                <option value="bill">Vendor bill</option>
              </select></label
            >
            <label
              >Counterparty<select
                appField
                [value]="counterparty()"
                (change)="counterparty.set(value($event))"
              >
                @for (name of ledger.counterparties[kind()]; track name) {
                  <option [value]="name">{{ name }}</option>
                }
              </select></label
            >
            <label
              >Amount (INR)<input
                appField
                type="text"
                inputmode="decimal"
                required
                pattern="[0-9]+\\.[0-9]{2}"
                placeholder="1250.50"
                [value]="amount()"
                (input)="amount.set(value($event))"
            /></label>
            <button appButton type="submit" [disabled]="busy()">Create draft</button>
          </form>
          <div class="accounting__scroll">
            <table>
              <caption>
                Invoices and vendor bills
              </caption>
              <thead>
                <tr>
                  <th scope="col">Document</th>
                  <th scope="col">Counterparty</th>
                  <th scope="col">Amount</th>
                  <th scope="col">State</th>
                  <th scope="col">Paid</th>
                  <th scope="col">Outstanding</th>
                  <th scope="col">Payment status</th>
                  <th scope="col">Action</th>
                </tr>
              </thead>
              <tbody>
                @for (document of ledger.documents; track document.id) {
                  <tr>
                    <th scope="row">{{ document.kind }} #{{ document.id }}</th>
                    <td>{{ document.counterparty }}</td>
                    <td>₹{{ document.amount }}</td>
                    <td>{{ document.state }}</td>
                    <td>₹{{ document.paid }}</td>
                    <td>₹{{ document.outstanding }}</td>
                    <td>{{ document.payment_status }}</td>
                    <td>
                      @if (document.state === 'draft') {
                        <button
                          appButton
                          variant="outline"
                          size="small"
                          type="button"
                          [disabled]="busy()"
                          (click)="confirm(document.id)"
                        >
                          Confirm
                        </button>
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="8">No documents yet. Create one or load a scenario.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <section class="accounting__section" aria-labelledby="payment-title">
          <div class="accounting__section-head">
            <p class="eyebrow">02 / RECONCILIATION</p>
            <h2 id="payment-title">Allocate a payment</h2>
            <p>
              Enter an amount for each confirmed document. One payment can reconcile several
              documents; later payments can finish a partial balance.
            </p>
          </div>
          <div class="accounting__pay-controls">
            <label
              >Payment type<select
                appField
                [value]="paymentKind()"
                (change)="setPaymentKind($event)"
              >
                <option value="invoice">Customer receipt</option>
                <option value="bill">Vendor payment</option>
              </select></label
            >
          </div>
          <form (submit)="pay($event)" class="accounting__allocations">
            @for (document of openDocuments(); track document.id) {
              <label
                ><span
                  >{{ document.kind }} #{{ document.id }} · {{ document.counterparty }} ·
                  outstanding ₹{{ document.outstanding }}</span
                ><input
                  appField
                  type="text"
                  inputmode="decimal"
                  placeholder="0.00"
                  [attr.aria-label]="'Payment allocation for ' + document.kind + ' ' + document.id"
                  [value]="allocations()[document.id] ?? ''"
                  (input)="setAllocation(document.id, value($event))"
              /></label>
            } @empty {
              <p>No confirmed {{ paymentKind() }} balance is open.</p>
            }
            <button appButton type="submit" [disabled]="busy() || !openDocuments().length">
              Register payment
            </button>
          </form>
          <div class="accounting__scroll">
            <table>
              <caption>
                Payment allocations
              </caption>
              <thead>
                <tr>
                  <th scope="col">Payment</th>
                  <th scope="col">Type</th>
                  <th scope="col">Amount</th>
                  <th scope="col">Reconciled documents</th>
                </tr>
              </thead>
              <tbody>
                @for (payment of ledger.payments; track payment.id) {
                  <tr>
                    <th scope="row">#{{ payment.id }}</th>
                    <td>{{ payment.kind }}</td>
                    <td>₹{{ payment.amount }}</td>
                    <td>
                      @for (allocation of payment.allocations; track allocation.document_id) {
                        <span class="accounting__allocation"
                          >#{{ allocation.document_id }}: ₹{{ allocation.amount }}</span
                        >
                      }
                    </td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="4">No payments yet.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
        </section>

        <section class="accounting__section" aria-labelledby="ledger-title">
          <div class="accounting__section-head">
            <p class="eyebrow">03 / DOUBLE ENTRY</p>
            <h2 id="ledger-title">Journal and balances</h2>
            <p>
              Each posting has equal debits and credits. Receivables and payables change only when
              the server accepts a confirmed document or payment.
            </p>
          </div>
          <div class="accounting__metrics">
            <div>
              <span>Receivable</span><strong>₹{{ ledger.receivable }}</strong>
            </div>
            <div>
              <span>Payable</span><strong>₹{{ ledger.payable }}</strong>
            </div>
            <div>
              <span>Trial debits</span><strong>₹{{ ledger.trial_totals.debit }}</strong>
            </div>
            <div>
              <span>Trial credits</span><strong>₹{{ ledger.trial_totals.credit }}</strong>
            </div>
          </div>
          <div class="accounting__scroll">
            <table>
              <caption>
                Generated journal entries
              </caption>
              <thead>
                <tr>
                  <th scope="col">Entry</th>
                  <th scope="col">Source</th>
                  <th scope="col">Account</th>
                  <th scope="col">Debit</th>
                  <th scope="col">Credit</th>
                </tr>
              </thead>
              <tbody>
                @for (entry of ledger.journal; track entry.id) {
                  @for (line of entry.lines; track line.account) {
                    <tr>
                      <th scope="row">#{{ entry.id }}</th>
                      <td>{{ entry.source }}</td>
                      <td>{{ accountName(ledger, line.account) }}</td>
                      <td>₹{{ line.debit }}</td>
                      <td>₹{{ line.credit }}</td>
                    </tr>
                  }
                  <tr class="accounting__subtotal">
                    <td colspan="3">Entry totals</td>
                    <td>₹{{ entry.debit_total }}</td>
                    <td>₹{{ entry.credit_total }}</td>
                  </tr>
                } @empty {
                  <tr>
                    <td colspan="5">Confirm a document to generate journal lines.</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="accounting__scroll">
            <table>
              <caption>
                Chart of accounts
              </caption>
              <thead>
                <tr>
                  <th scope="col">Code</th>
                  <th scope="col">Account</th>
                  <th scope="col">Type</th>
                </tr>
              </thead>
              <tbody>
                @for (account of ledger.accounts; track account.code) {
                  <tr>
                    <th scope="row">{{ account.code }}</th>
                    <td>{{ account.name }}</td>
                    <td>{{ account.type }}</td>
                  </tr>
                }
              </tbody>
            </table>
          </div>
          <div class="accounting__reports">
            <div class="accounting__scroll">
              <table>
                <caption>
                  Trial balance
                </caption>
                <thead>
                  <tr>
                    <th scope="col">Account</th>
                    <th scope="col">Debit</th>
                    <th scope="col">Credit</th>
                  </tr>
                </thead>
                <tbody>
                  @for (row of ledger.trial_balance; track row.code) {
                    <tr>
                      <th scope="row">{{ row.code }} · {{ row.name }}</th>
                      <td>₹{{ row.debit }}</td>
                      <td>₹{{ row.credit }}</td>
                    </tr>
                  }
                </tbody>
                <tfoot>
                  <tr>
                    <th scope="row">Total</th>
                    <td>₹{{ ledger.trial_totals.debit }}</td>
                    <td>₹{{ ledger.trial_totals.credit }}</td>
                  </tr>
                </tfoot>
              </table>
            </div>
            <div class="accounting__scroll">
              <table>
                <caption>
                  Simplified profit and loss
                </caption>
                <tbody>
                  <tr>
                    <th scope="row">Revenue</th>
                    <td>₹{{ ledger.profit_loss.revenue }}</td>
                  </tr>
                  <tr>
                    <th scope="row">Expenses</th>
                    <td>₹{{ ledger.profit_loss.expenses }}</td>
                  </tr>
                  <tr>
                    <th scope="row">Net</th>
                    <td>₹{{ ledger.profit_loss.net }}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>
        </section>
      } @else {
        <div class="accounting__start">
          <p>
            Start a private, temporary demonstration session. The session expires after 30 minutes.
          </p>
          <button appButton type="button" [disabled]="busy()" (click)="start()">Start demo</button>
        </div>
      }

      <section class="accounting__section" aria-labelledby="principles-title">
        <p class="eyebrow">04 / HOW IT WORKS</p>
        <h2 id="principles-title">Accounting principles in this model</h2>
        <div class="accounting__principles">
          <p>
            <strong>Accrual posting.</strong> Confirming a customer invoice debits receivables and
            credits sales revenue. Confirming a vendor bill debits operating expense and credits
            payables.
          </p>
          <p>
            <strong>Settlement.</strong> A customer receipt debits cash and credits receivables. A
            vendor payment debits payables and credits cash. Allocation cannot exceed a document's
            outstanding amount.
          </p>
          <p>
            <strong>Reconciliation.</strong> Each payment records its exact document allocations.
            Partial and multiple payments reduce outstanding balances without changing the original
            invoice or bill amount.
          </p>
          <p>
            <strong>Scope.</strong> This simplified INR model omits tax, inventory valuation, bank
            clearing, dates, reversals and statutory reporting. It teaches journal balancing, not
            compliance.
          </p>
        </div>
      </section>
      <section class="accounting__section" aria-labelledby="api-title">
        <p class="eyebrow">05 / API TRACE</p>
        <h2 id="api-title">Inspect the last exchange</h2>
        <p>
          Only the most recent demo request is shown. The private session cookie is never displayed.
        </p>
        @if (exchange(); as trace) {
          <div class="accounting__trace">
            <div>
              <strong>{{ trace.method }} {{ trace.path }}</strong
              ><span>{{ trace.status }}</span>
            </div>
            <h3>Request</h3>
            <pre>{{ pretty(trace.request) }}</pre>
            <h3>Response</h3>
            <pre>{{ pretty(trace.response) }}</pre>
          </div>
        } @else {
          <p>No request yet.</p>
        }
      </section>
    </main>
  `,
  styleUrl: './accounting.page.scss',
  changeDetection: ChangeDetectionStrategy.OnPush,
})
export class AccountingPage implements OnInit {
  private readonly api = inject(AccountingApiService);
  readonly state = signal<AccountingState | null>(null);
  readonly busy = signal(false);
  readonly error = signal('');
  readonly exchange = signal<Exchange | null>(null);
  readonly kind = signal<DocumentKind>('invoice');
  readonly counterparty = signal('Demo Customer A');
  readonly amount = signal('');
  readonly paymentKind = signal<DocumentKind>('invoice');
  readonly allocations = signal<Record<number, string>>({});
  readonly openDocuments = computed(
    () =>
      this.state()?.documents.filter(
        (d) => d.kind === this.paymentKind() && d.state === 'confirmed' && d.outstanding !== '0.00',
      ) ?? [],
  );
  ngOnInit(): void {
    this.start();
  }
  value(event: Event): string {
    return (event.target as HTMLInputElement).value;
  }
  setKind(event: Event): void {
    const kind = this.value(event) as DocumentKind;
    this.kind.set(kind);
    this.counterparty.set(kind === 'invoice' ? 'Demo Customer A' : 'Sample Vendor A');
  }
  setPaymentKind(event: Event): void {
    this.paymentKind.set(this.value(event) as DocumentKind);
    this.allocations.set({});
  }
  setAllocation(id: number, value: string): void {
    this.allocations.update((current) => ({ ...current, [id]: value }));
  }
  accountName(state: AccountingState, code: string): string {
    return state.accounts.find((a) => a.code === code)?.name ?? code;
  }
  pretty(value: unknown): string {
    return JSON.stringify(value, null, 2);
  }
  private async request(
    method: string,
    path: string,
    body: unknown,
    call: Observable<AccountingState>,
  ): Promise<boolean> {
    if (this.busy()) return false;
    this.busy.set(true);
    this.error.set('');
    try {
      const result = await firstValueFrom(call);
      this.state.set(result);
      this.exchange.set({ method, path, request: body, response: result, status: '200 OK' });
      return true;
    } catch (reason) {
      const failure = reason as ApiError;
      const message = typeof failure?.message === 'string' ? failure.message : 'Request failed';
      this.error.set(message);
      this.exchange.set({
        method,
        path,
        request: body,
        response: { error: message },
        status: `${failure?.status ?? 0} Error`,
      });
      if (failure?.status === 401) this.state.set(null);
      return false;
    } finally {
      this.busy.set(false);
    }
  }
  start(): void {
    void this.request('POST', '/api/v1/accounting/session', {}, this.api.start());
  }
  reset(): void {
    void this.request('POST', '/api/v1/accounting/reset', {}, this.api.reset()).then((success) => {
      if (success) this.allocations.set({});
    });
  }
  loadScenario(name: 'partial' | 'reconciliation'): void {
    void this.request(
      'POST',
      `/api/v1/accounting/scenarios/${name}`,
      {},
      this.api.scenario(name),
    ).then((success) => {
      if (success) this.allocations.set({});
    });
  }
  create(event: Event): void {
    event.preventDefault();
    const body = { kind: this.kind(), counterparty: this.counterparty(), amount: this.amount() };
    void this.request(
      'POST',
      '/api/v1/accounting/documents',
      body,
      this.api.create(body.kind, body.counterparty, body.amount),
    ).then((success) => {
      if (success) this.amount.set('');
    });
  }
  confirm(id: number): void {
    void this.request(
      'POST',
      `/api/v1/accounting/documents/${id}/confirm`,
      {},
      this.api.confirm(id),
    );
  }
  pay(event: Event): void {
    event.preventDefault();
    const allocations: Allocation[] = Object.entries(this.allocations())
      .filter(([, amount]) => amount.trim())
      .map(([id, amount]) => ({ document_id: Number(id), amount }));
    const body = { kind: this.paymentKind(), allocations };
    void this.request(
      'POST',
      '/api/v1/accounting/payments',
      body,
      this.api.pay(body.kind, allocations),
    ).then((success) => {
      if (success) this.allocations.set({});
    });
  }
}
