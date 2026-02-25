'use client';

import Link from 'next/link';
import { AlertTriangle, ChevronRight } from 'lucide-react';
import { Card, CardHeader } from '@/shared/components';
import { formatCurrency } from '@/shared/utils';
import styles from '../styles/Dashboard.module.css';

interface BudgetAlertsProps {
  alerts: {
    categoryId: string;
    categoryName: string;
    budgetAmount: number;
    spent: number;
    percentage: number;
  }[];
}

export function BudgetAlerts({ alerts }: BudgetAlertsProps) {
  if (alerts.length === 0) {
    return null;
  }

  return (
    <Card className={styles.alertCard}>
      <CardHeader
        title="Peringatan Budget"
        action={
          <Link href="/budget" className={styles.viewAllLink}>
            Kelola Budget <ChevronRight className="w-4 h-4" />
          </Link>
        }
      />
      <div className={styles.alertList}>
        {alerts.map((alert) => {
          const isOver = alert.percentage >= 100;

          return (
            <div key={alert.categoryId} className={styles.alertItem}>
              <div className={styles.alertHeader}>
                <div className={styles.alertLeft}>
                  <AlertTriangle
                    className={styles.alertIcon}
                    style={{ color: isOver ? '#ef4444' : '#f59e0b' }}
                  />
                  <span className={styles.alertCategory}>{alert.categoryName}</span>
                </div>
                <span
                  className={styles.alertPercent}
                  style={{ color: isOver ? '#ef4444' : '#f59e0b' }}
                >
                  {alert.percentage.toFixed(0)}%
                </span>
              </div>
              <div className={styles.alertProgress}>
                <div
                  className={styles.alertProgressBar}
                  style={{
                    width: `${Math.min(alert.percentage, 100)}%`,
                    backgroundColor: isOver ? '#ef4444' : '#f59e0b',
                  }}
                />
              </div>
              <div className={styles.alertInfo}>
                <span>{formatCurrency(alert.spent)}</span>
                <span>dari {formatCurrency(alert.budgetAmount)}</span>
              </div>
            </div>
          );
        })}
      </div>
    </Card>
  );
}
