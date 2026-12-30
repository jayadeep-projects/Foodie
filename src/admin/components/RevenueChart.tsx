import { useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { AdminDateRange } from '../../types/admin.types';
import { REVENUE_SERIES_BY_RANGE } from '../data/adminMockData';
import { formatInr } from '../utils/adminMetrics';
import './RevenueChart.css';

interface RevenueChartProps {
  title?: string;
  subtitle?: string;
  defaultRange?: AdminDateRange;
}

const RANGE_OPTIONS: { id: AdminDateRange; label: string }[] = [
  { id: 'daily', label: 'Daily' },
  { id: 'weekly', label: 'Weekly' },
  { id: 'monthly', label: 'Monthly' },
  { id: 'yearly', label: 'Yearly' },
];

function formatCompactInr(val: number): string {
  if (val >= 100000) return `₹${(val / 100000).toFixed(1)}L`;
  if (val >= 1000) return `₹${Math.round(val / 1000)}K`;
  return `₹${val}`;
}

/**
 * Interactive Recharts area chart comparing Gross Order Value vs Platform Commission (18%)
 * across Daily, Weekly, Monthly, and Yearly ranges (illustrative seed series).
 */
export function RevenueChart({
  title = 'Revenue & Commission Analytics',
  subtitle = 'Gross order value vs platform earnings (INR)',
  defaultRange = 'monthly',
}: RevenueChartProps) {
  const [range, setRange] = useState<AdminDateRange>(defaultRange);

  const chartData = useMemo(() => REVENUE_SERIES_BY_RANGE[range], [range]);

  const totals = useMemo(() => {
    const gross = chartData.reduce((acc, p) => acc + p.grossRevenue, 0);
    const commission = chartData.reduce((acc, p) => acc + p.platformCommission, 0);
    const orders = chartData.reduce((acc, p) => acc + p.orders, 0);
    return { gross, commission, orders };
  }, [chartData]);

  return (
    <section className="admin-panel revenue-chart-card">
      <div className="revenue-chart__head">
        <div>
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>

        <div className="range-tabs" role="tablist" aria-label="Revenue date range">
          {RANGE_OPTIONS.map((opt) => (
            <button
              key={opt.id}
              type="button"
              role="tab"
              aria-selected={range === opt.id}
              className={`range-tab ${range === opt.id ? 'range-tab--active' : ''}`}
              onClick={() => setRange(opt.id)}
            >
              {opt.label}
            </button>
          ))}
        </div>
      </div>

      <div className="revenue-chart__summary">
        <div>
          <span>Period Gross Sales</span>
          <strong>{formatInr(totals.gross)}</strong>
        </div>
        <div>
          <span>Platform Commission (18%)</span>
          <strong className="text-success">{formatInr(totals.commission)}</strong>
        </div>
        <div>
          <span>Total Orders</span>
          <strong>{totals.orders.toLocaleString('en-IN')}</strong>
        </div>
      </div>

      <div className="revenue-chart__canvas">
        {chartData.length === 0 ? (
          <div className="admin-empty-state admin-empty-state--tall">
            <strong>No revenue data yet</strong>
            <span>
              {range.charAt(0).toUpperCase() + range.slice(1)} revenue and
              commission trends will appear once orders are recorded.
            </span>
          </div>
        ) : (
          <ResponsiveContainer width="100%" height={290}>
            <AreaChart data={chartData} margin={{ top: 10, right: 16, left: 0, bottom: 0 }}>
              <defs>
                <linearGradient id="grossGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#ff5a1f" stopOpacity={0.28} />
                  <stop offset="95%" stopColor="#ff5a1f" stopOpacity={0.02} />
                </linearGradient>
                <linearGradient id="commGrad" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#16a34a" stopOpacity={0.25} />
                  <stop offset="95%" stopColor="#16a34a" stopOpacity={0.02} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#e6e8ee" vertical={false} />
              <XAxis
                dataKey="label"
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
              />
              <YAxis
                tickFormatter={formatCompactInr}
                tick={{ fill: '#6b7280', fontSize: 12 }}
                axisLine={false}
                tickLine={false}
                width={64}
              />
              <Tooltip
                formatter={(value, name) => [
                  formatInr(Number(value ?? 0)),
                  name === 'grossRevenue'
                    ? 'Gross Order Value'
                    : 'Platform Commission',
                ]}
                contentStyle={{
                  borderRadius: '12px',
                  border: '1px solid #e6e8ee',
                  boxShadow: '0 8px 24px rgba(22, 24, 29, 0.1)',
                  fontSize: '0.84rem',
                }}
              />
              <Legend
                formatter={(value: string) =>
                  value === 'grossRevenue'
                    ? 'Gross Order Value'
                    : 'Platform Commission (18%)'
                }
                wrapperStyle={{ fontSize: '0.82rem', paddingTop: '8px' }}
              />
              <Area
                type="monotone"
                dataKey="grossRevenue"
                stroke="#ff5a1f"
                strokeWidth={2.6}
                fillOpacity={1}
                fill="url(#grossGrad)"
              />
              <Area
                type="monotone"
                dataKey="platformCommission"
                stroke="#16a34a"
                strokeWidth={2.2}
                fillOpacity={1}
                fill="url(#commGrad)"
              />
            </AreaChart>
          </ResponsiveContainer>
        )}
      </div>
    </section>
  );
}
