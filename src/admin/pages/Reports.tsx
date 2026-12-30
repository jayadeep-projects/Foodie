import { useMemo, useState } from 'react';
import {
  Download,
  FileBarChart2,
  Printer,
} from 'lucide-react';
import { useAuth } from '../../context/AuthContext';
import { useOrders } from '../../context/OrdersContext';
import { POPULAR_DISHES } from '../../data/foods';
import { RESTAURANTS } from '../../data/restaurants';
import { PLATFORM_COMMISSION_RATE } from '../data/adminMockData';
import {
  computeDashboardMetrics,
  formatInr,
  mapLiveOrderToAdminView,
} from '../utils/adminMetrics';
import { buildCustomerSummaries } from '../utils/customerMetrics';
import { downloadCsvFile } from '../utils/csvExport';
import type { CsvCell } from '../utils/csvExport';
import './Reports.css';

interface ReportsProps {
  onNotify: (message: string) => void;
}

type ReportKind =
  | 'revenue'
  | 'orders'
  | 'customers'
  | 'restaurants'
  | 'food';

type DateRangePreset =
  | 'today'
  | 'last-7-days'
  | 'last-30-days'
  | 'this-month'
  | 'custom';

function getDateWindow(
  preset: DateRangePreset,
  customStart: string,
  customEnd: string
): { start: string; end: string } {
  const now = new Date();
  const endIso = now.toISOString().slice(0, 10);

  if (preset === 'today') return { start: endIso, end: endIso };
  if (preset === 'last-7-days') {
    const d = new Date(now.getTime() - 6 * 86400000);
    return { start: d.toISOString().slice(0, 10), end: endIso };
  }
  if (preset === 'last-30-days') {
    const d = new Date(now.getTime() - 29 * 86400000);
    return { start: d.toISOString().slice(0, 10), end: endIso };
  }
  if (preset === 'this-month') {
    return { start: `${endIso.slice(0, 7)}-01`, end: endIso };
  }
  return {
    start: customStart || '2000-01-01',
    end: customEnd || endIso,
  };
}

export function Reports({ onNotify }: ReportsProps) {
  const { user, registeredAccounts } = useAuth();
  const { orders: liveOrders } = useOrders();

  const [reportKind, setReportKind] = useState<ReportKind>('revenue');
  const [preset, setPreset] = useState<DateRangePreset>('last-30-days');
  const [customStart, setCustomStart] = useState<string>('');
  const [customEnd, setCustomEnd] = useState<string>('');

  const windowRange = useMemo(
    () => getDateWindow(preset, customStart, customEnd),
    [preset, customStart, customEnd]
  );

  const filteredOrders = useMemo(
    () =>
      liveOrders
        .map((ord) => mapLiveOrderToAdminView(ord, user?.fullName ?? 'Customer'))
        .filter(
          (ord) =>
            ord.isoDate >= windowRange.start && ord.isoDate <= windowRange.end
        ),
    [liveOrders, user?.fullName, windowRange]
  );

  const metrics = useMemo(
    () => computeDashboardMetrics(filteredOrders, []),
    [filteredOrders]
  );

  const customerMetrics = useMemo(
    () =>
      buildCustomerSummaries(
        registeredAccounts.map((acc) => acc.user),
        liveOrders,
        []
      ),
    [registeredAccounts, liveOrders]
  );

  const reportData = useMemo<{
    title: string;
    headers: string[];
    rows: CsvCell[][];
  }>(() => {
    switch (reportKind) {
      case 'revenue':
        return {
          title: 'Revenue Summary Report',
          headers: ['Metric', 'Value'],
          rows: [
            ['Date Range', `${windowRange.start} to ${windowRange.end}`],
            ['Gross Order Value (INR)', metrics.grossRevenue],
            [
              `Platform Commission (${Math.round(PLATFORM_COMMISSION_RATE * 100)}%)`,
              Math.round(metrics.grossRevenue * PLATFORM_COMMISSION_RATE),
            ],
            ['Refund Amount (INR)', metrics.refundedAmount],
            ['Net Platform Revenue (INR)', metrics.netPlatformRevenue],
            ['Total Orders', metrics.totalOrders],
            ['Average Order Value (INR)', metrics.averageOrderValue],
          ],
        };
      case 'orders':
        return {
          title: 'Orders Detail Report',
          headers: [
            'Order ID',
            'Date',
            'Customer',
            'Restaurant',
            'Amount (INR)',
            'Payment Status',
            'Order Status',
          ],
          rows: filteredOrders.map((ord) => [
            ord.id,
            ord.isoDate,
            ord.customerName,
            ord.restaurantName,
            ord.amount,
            ord.paymentStatus,
            ord.orderStatus,
          ]),
        };
      case 'customers':
        return {
          title: 'Customer Report',
          headers: ['Name', 'Email', 'Phone', 'Total Orders', 'Total Spend (INR)', 'Status'],
          rows: customerMetrics.customers.map((c) => [
            c.fullName,
            c.email,
            c.phone,
            c.totalOrders,
            c.totalSpent,
            c.status,
          ]),
        };
      case 'restaurants':
        return {
          title: 'Restaurant Performance Report',
          headers: ['Restaurant', 'Cuisines', 'Rating', 'Orders in Range', 'Revenue (INR)'],
          rows: RESTAURANTS.map((rest) => {
            const match = metrics.topRestaurants.find((t) => t.name === rest.name);
            return [
              rest.name,
              rest.cuisines.join(' / '),
              rest.rating.toFixed(1),
              match?.orders ?? 0,
              match?.revenue ?? 0,
            ];
          }),
        };
      case 'food':
        return {
          title: 'Food Popularity Report',
          headers: ['Dish', 'Restaurant', 'Category', 'Dietary', 'Price (INR)', 'Rating'],
          rows: POPULAR_DISHES.map((dish) => [
            dish.name,
            dish.restaurantName,
            dish.category,
            dish.dietary,
            dish.price,
            dish.rating.toFixed(1),
          ]),
        };
    }
  }, [reportKind, windowRange, metrics, filteredOrders, customerMetrics]);

  const handleExportCsv = () => {
    downloadCsvFile(
      `foodie-${reportKind}-${windowRange.end}.csv`,
      reportData.headers,
      reportData.rows
    );
    onNotify(`Exported ${reportData.title} as CSV.`);
  };

  const handleExportPdf = () => {
    onNotify('Opening print dialog — choose "Save as PDF".');
    window.print();
  };

  return (
    <div className="admin-reports">
      <section className="admin-panel reports-controls">
        <div className="review-tabs" role="tablist" aria-label="Report type">
          {(
            [
              { id: 'revenue', label: 'Revenue' },
              { id: 'orders', label: 'Orders' },
              { id: 'customers', label: 'Customers' },
              { id: 'restaurants', label: 'Restaurants' },
              { id: 'food', label: 'Food Popularity' },
            ] as { id: ReportKind; label: string }[]
          ).map((tab) => (
            <button
              key={tab.id}
              type="button"
              role="tab"
              aria-selected={reportKind === tab.id}
              className={`review-tab ${
                reportKind === tab.id ? 'review-tab--active' : ''
              }`}
              onClick={() => setReportKind(tab.id)}
            >
              {tab.label}
            </button>
          ))}
        </div>

        <div className="reports-toolbar">
          <div className="catalog-toolbar__right">
            <select
              value={preset}
              onChange={(e) => setPreset(e.target.value as DateRangePreset)}
              aria-label="Report date range"
            >
              <option value="today">Today</option>
              <option value="last-7-days">Last 7 days</option>
              <option value="last-30-days">Last 30 days</option>
              <option value="this-month">This month</option>
              <option value="custom">Custom range</option>
            </select>

            {preset === 'custom' && (
              <>
                <input
                  type="date"
                  value={customStart}
                  onChange={(e) => setCustomStart(e.target.value)}
                  aria-label="Custom start date"
                  className="report-date-input"
                />
                <input
                  type="date"
                  value={customEnd}
                  onChange={(e) => setCustomEnd(e.target.value)}
                  aria-label="Custom end date"
                  className="report-date-input"
                />
              </>
            )}
          </div>

          <div className="reports-export-btns">
            <button
              type="button"
              className="btn btn-outline report-btn"
              onClick={handleExportCsv}
            >
              <Download size={15} /> Export CSV
            </button>
            <button
              type="button"
              className="btn btn-primary report-btn"
              onClick={handleExportPdf}
            >
              <Printer size={15} /> Print / PDF
            </button>
          </div>
        </div>
      </section>

      <section className="admin-panel report-sheet">
        <div className="admin-panel__head">
          <div>
            <h2>
              <FileBarChart2 size={18} className="inline-icon" />{' '}
              {reportData.title}
            </h2>
            <p>
              Period: {windowRange.start} to {windowRange.end} ·{' '}
              {reportData.rows.length} row
              {reportData.rows.length === 1 ? '' : 's'}
            </p>
          </div>
          {reportKind === 'revenue' && (
            <strong className="report-highlight">
              Net Revenue: {formatInr(metrics.netPlatformRevenue)}
            </strong>
          )}
        </div>

        {reportData.rows.length === 0 ? (
          <div className="admin-empty-state admin-empty-state--tall">
            <strong>No records in this range</strong>
            <span>Place orders or expand the date range to populate data.</span>
          </div>
        ) : (
          <div className="admin-table-wrap">
            <table className="admin-table">
              <thead>
                <tr>
                  {reportData.headers.map((header) => (
                    <th key={header}>{header}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {reportData.rows.map((row, idx) => (
                  <tr key={idx}>
                    {row.map((cell, cIdx) => (
                      <td key={cIdx}>
                        {cIdx === 0 ? <strong>{String(cell ?? '')}</strong> : String(cell ?? '')}
                      </td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
