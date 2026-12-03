import { DataTable, type Column } from './ui/DataTable';
import { EmptyState, ErrorState, SampleBadge, Skeleton } from './ui/states';
import './ui/tokens.css';
import './states-demo.css';

interface Row extends Record<string, unknown> {
  id: string;
  customer: string;
  amount: number;
}

const COLUMNS: Column<Row>[] = [
  { key: 'id', label: 'Order' },
  { key: 'customer', label: 'Customer' },
  { key: 'amount', label: 'Amount', numeric: true },
];

/** Every state a screen shows when it isn't showing data, on one page, so the check can read them. */
export function States({ theme }: { theme: 'dark' | 'light' }) {
  return (
    <div className="ux" data-theme={theme}>
      <main className="sd">
        <header className="sd__head">
          <h1 className="sd__title">Every other state</h1>
          <SampleBadge />
        </header>
        <section className="ux-card">
          <h2 className="ux-label">Loading</h2>
          <Skeleton lines={3} block={96} />
        </section>
        <section className="ux-card">
          <h2 className="ux-label">Empty</h2>
          <EmptyState
            title="No orders in this range"
            body="Widen the dates, or check back after the next sale."
            action={
              <button type="button" className="ux-button" data-variant="primary">
                Show all time
              </button>
            }
          />
        </section>
        <section className="ux-card">
          <h2 className="ux-label">Error</h2>
          <ErrorState what="Revenue" onRetry={() => undefined} />
        </section>
        <section className="ux-card">
          <h2 className="ux-label">An empty table</h2>
          <DataTable rows={[]} columns={COLUMNS} caption="Orders" rowKey="id" empty="No orders match these filters." />
        </section>
        <section className="ux-card">
          <h2 className="ux-label">Tones</h2>
          <p className="sd__chips">
            <span className="ux-chip">Paid</span>
            <span className="ux-chip" data-tone="positive">+4.2%</span>
            <span className="ux-chip" data-tone="negative">Refunded</span>
            <span className="ux-chip" data-tone="warning">Pending</span>
            <button type="button" className="ux-button">
              Export
            </button>
          </p>
        </section>
      </main>
    </div>
  );
}
