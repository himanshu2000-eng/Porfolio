# Fuel Station ERP engineering analysis

The checked-out API, Angular and Flutter sources contain station operations linked to accounting. The API uses FastAPI request schemas, model/route modules, PostgreSQL procedures, services and scheduled jobs. The web client groups pages by accounting, customer/vendor, subscription, station and reporting workflows. The mobile client has screens, controllers, models and API services for operational tasks. Source review does not prove a production deployment or Himanshu Gondaliya's personal role.

## Feature findings

The status definitions and individual evidence are in [the evidence matrix](ENGINEERING_EVIDENCE_MATRIX.md). Accounting models include account, move, move line, payment and reconciliation entities. Tested paths inspect balanced debit/credit lines, reconciliation, inventory valuation and report responses. Customer invoices, vendor bills, payment registration, partial allocation, journal entries, general ledger, profit and loss, balance sheet, tax statements, shift operations and subscriptions have source-level implementations. A distinct trial balance workflow was not found in this bounded review. Do not infer an end-to-end audited accounting system from individual paths.

## Engineering challenges for owner interview

| Requirement and technical problem | Source-level approach and concepts | Trade-off, security, failure and test evidence | Owner discussion prompt |
| --- | --- | --- | --- |
| Keep invoices, bills and payments consistent when amounts are split or only partly settled | Move and payment handlers coordinate relational records and database procedures; reconciliation paths track partial/full settlement | Database procedure coupling can make behavior harder to trace; permissions and rollback behavior need review. Reconciliation, split-invoice and payment tests exist. | Which parts did you design or change, and what invariant did you enforce? |
| Represent fuel sales and stock value in financial reports | Station/shift, product stock, accounting move and valuation paths connect operational events to ledger entries | The source includes a valuation test asserting balanced lines. Production valuation policy, correction handling and period close are unverified. | What event triggered posting, and how did you handle corrections? |
| Serve report views across station scopes | Ledger, profit/loss, balance-sheet and tax modules plus station-filter tests | Filters and access checks appear in handlers; performance and real data accuracy were not measured. | Which reports did you build, and what was the hardest query or reconciliation case? |

## Architectural and publication limits

There is evidence of role/permission checks, typed requests, API error handling, scheduled reminders/transfers, email/PDF helpers and external service adapters. Their full security and deployment posture was not verified. This document intentionally excludes procedure text, private routes, infrastructure details, customer records and financial figures. Any exact architecture diagram, outcome, metric, responsibility, or public project description needs owner confirmation and permission.
