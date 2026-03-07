'use client';

import { useCallback, useEffect, useState } from 'react';
import Image from 'next/image';
import pizzaBanner from '@/assets/images/pizza-banner.png';
import pizzaFull from '@/assets/images/pizzaFull.png';
import { fetchActiveQuests, Quest, QuestItemType } from '../services/questService';
import styles from '../styles/DailyQuest.module.css';

// ─── Helpers ──────────────────────────────────────────────────────────────────

function formatRp(n: number) {
  if (n >= 1_000_000) return `Rp ${(n / 1_000_000).toFixed(1).replace('.0', '')} jt`;
  if (n >= 1_000) return `Rp ${(n / 1_000).toFixed(0)} rb`;
  return `Rp ${n.toLocaleString('id-ID')}`;
}

function formatValue(type: QuestItemType, value: number) {
  switch (type) {
    case 'transaction_count': return `${value} transaksi`;
    case 'total_income':
    case 'total_expense':
    case 'income_expense_diff': return formatRp(value);
  }
}

const ITEM_ICON: Record<QuestItemType, string> = {
  transaction_count: '📝',
  total_income: '💰',
  income_expense_diff: '🏦',
  total_expense: '🛡️',
};

const ITEM_FILL: Record<QuestItemType, string> = {
  transaction_count: styles.fillNormal,
  total_income: styles.fillNormal,
  income_expense_diff: styles.fillNormal,
  total_expense: styles.fillWarning,
};

// ─── Component ────────────────────────────────────────────────────────────────

export default function DailyQuest() {
  const [isOpen, setIsOpen] = useState(false);
  const [quests, setQuests] = useState<Quest[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const load = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const data = await fetchActiveQuests();
      setQuests(data);
    } catch {
      setError('Gagal memuat misi');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    load();
  }, [load]);

  // Refresh data setiap kali panel dibuka
  const handleOpen = () => {
    setIsOpen((o) => {
      if (!o) load();
      return !o;
    });
  };

  const totalCompleted = quests.reduce((s, q) => s + q.progress.completed, 0);
  const totalItems = quests.reduce((s, q) => s + q.progress.total, 0);
  const allCompleted = totalItems > 0 && totalCompleted === totalItems;

  return (
    <>
      <button
        className={`${styles.fab} ${allCompleted ? styles.fabCompleted : ''}`}
        onClick={handleOpen}
        title="Misi Aktif"
      >
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img src={pizzaFull.src} alt="Pizza" width={60} height={60} className={styles.pizzaIcon} />
        {totalItems > 0 && (
          <span className={styles.badge}>{totalCompleted}/{totalItems}</span>
        )}
      </button>

      {isOpen && (
        <>
          <div className={styles.overlay} onClick={() => setIsOpen(false)} />
          <div className={styles.panel}>

            {/* Banner */}
            <div className={styles.bannerWrapper}>
              <Image src={pizzaBanner} alt="Mission" fill className={styles.bannerImage} priority />
              <div className={styles.bannerOverlay} />
              <button className={styles.closeBtn} onClick={() => setIsOpen(false)}>✕</button>
              <div className={styles.bannerContent}>
                <p className={styles.bannerTitle}>🍕 Misi Aktif</p>
                <p className={styles.bannerSub}>
                  {quests.length > 0
                    ? `${quests.length} misi berjalan`
                    : 'Pantau progres keuanganmu'}
                </p>
              </div>
            </div>

            {/* Body */}
            <div className={styles.body}>

              {/* Loading */}
              {loading && (
                <div className={styles.stateBox}>
                  <div className={styles.spinner} />
                  <p>Memuat misi...</p>
                </div>
              )}

              {/* Error */}
              {!loading && error && (
                <div className={styles.stateBox}>
                  <p className={styles.errorText}>{error}</p>
                  <button className={styles.retryBtn} onClick={load}>Coba Lagi</button>
                </div>
              )}

              {/* Empty */}
              {!loading && !error && quests.length === 0 && (
                <div className={styles.stateBox}>
                  <span style={{ fontSize: '2.5rem' }}>🎯</span>
                  <p className={styles.emptyText}>Belum ada misi aktif saat ini</p>
                </div>
              )}

              {/* Quest List */}
              {!loading && !error && quests.map((quest) => (
                <div key={quest.id} className={styles.questBlock}>

                  {/* Quest Header */}
                  <div className={styles.questHeader}>
                    <div className={styles.questTitleRow}>
                      <p className={styles.questTitle}>{quest.title}</p>
                      {quest.isRecurring && (
                        <span className={styles.recurringTag}>🔄 Berulang</span>
                      )}
                    </div>
                    <div className={styles.questMeta}>
                      <span className={styles.metaItem}>⏳ {quest.daysLeft} hari lagi</span>
                      <span className={styles.metaItem}>
                        {new Date(quest.startDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                        {' – '}
                        {new Date(quest.endDate).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' })}
                      </span>
                    </div>
                  </div>

                  {/* Quest Overall Progress */}
                  <div className={styles.overallProgress}>
                    <div className={styles.overallInfo}>
                      <span className={styles.overallLabel}>Progress</span>
                      <span className={styles.overallCount}>
                        {quest.progress.completed}/{quest.progress.total} selesai
                      </span>
                    </div>
                    <div className={styles.progressBar}>
                      <div
                        className={styles.progressFill}
                        style={{ width: `${quest.progress.percentage}%` }}
                      />
                    </div>
                  </div>

                  {/* Mission Items */}
                  <div className={styles.itemList}>
                    {quest.items.map((item) => (
                      <div
                        key={item.id}
                        className={`${styles.itemCard} ${item.isCompleted ? styles.itemDone : ''}`}
                      >
                        <div className={styles.itemHeader}>
                          <span className={styles.itemIcon}>{ITEM_ICON[item.type]}</span>
                          <div className={styles.itemInfo}>
                            <p className={styles.itemName}>{item.name}</p>
                            <p className={styles.itemDesc}>{item.description}</p>
                          </div>
                          {item.isCompleted && <span className={styles.doneTag}>✅</span>}
                        </div>
                        <div className={styles.itemBarWrap}>
                          <div className={styles.itemBar}>
                            <div
                              className={`${styles.itemFill} ${
                                item.isCompleted ? styles.fillDone : ITEM_FILL[item.type]
                              }`}
                              style={{ width: `${item.percentage}%` }}
                            />
                          </div>
                          <div className={styles.itemStats}>
                            <span>{formatValue(item.type, item.currentValue)}</span>
                            <span className={styles.itemTarget}>
                              / {formatValue(item.type, item.targetValue)}
                            </span>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>

                </div>
              ))}

              {allCompleted && (
                <div className={styles.allDone}>
                  🎉 Semua misi selesai! Luar biasa!
                </div>
              )}

            </div>
          </div>
        </>
      )}
    </>
  );
}
