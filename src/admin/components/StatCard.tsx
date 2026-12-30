import type { ReactNode } from 'react';
import { TrendingDown, TrendingUp } from 'lucide-react';
import './StatCard.css';

export type StatCardTone = 'orange' | 'green' | 'blue' | 'indigo' | 'rose';

export interface StatCardProps {
  title: string;
  value: string;
  subtitle: string;
  icon: ReactNode;
  tone?: StatCardTone;
  trend?: string;
  trendDirection?: 'up' | 'down';
}

export function StatCard({
  title,
  value,
  subtitle,
  icon,
  tone = 'orange',
  trend,
  trendDirection = 'up',
}: StatCardProps) {
  return (
    <article className="admin-stat-card">
      <div className="admin-stat-card__top">
        <span className={`admin-stat-card__icon admin-stat-card__icon--${tone}`}>
          {icon}
        </span>
        {trend && (
          <span
            className={`admin-stat-card__trend admin-stat-card__trend--${trendDirection}`}
          >
            {trendDirection === 'up' ? (
              <TrendingUp size={13} aria-hidden="true" />
            ) : (
              <TrendingDown size={13} aria-hidden="true" />
            )}
            {trend}
          </span>
        )}
      </div>
      <div className="admin-stat-card__title">{title}</div>
      <div className="admin-stat-card__value">{value}</div>
      <div className="admin-stat-card__subtitle">{subtitle}</div>
    </article>
  );
}
