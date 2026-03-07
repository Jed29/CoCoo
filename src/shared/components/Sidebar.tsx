'use client';

import Link from 'next/link';
import Image from 'next/image';
import logoImg from '@/assets/images/logo.png';
import { usePathname } from 'next/navigation';
import {
  LayoutDashboard,
  ArrowLeftRight,
  Tags,
  PiggyBank,
  BarChart3,
  Wallet,
  RefreshCw,
  Settings,
  LogOut,
  X,
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import { cn } from '@/shared/utils';
import styles from '@/shared/styles/Sidebar.module.css';

const menuItems = [
  { href: '/dashboard', icon: LayoutDashboard, label: 'Dashboard' },
  { href: '/transactions', icon: ArrowLeftRight, label: 'Transaksi' },
  { href: '/categories', icon: Tags, label: 'Kategori' },
  { href: '/budget', icon: PiggyBank, label: 'Budget' },
  { href: '/reports', icon: BarChart3, label: 'Laporan' },
  { href: '/wallets', icon: Wallet, label: 'Rekening' },
  { href: '/recurring', icon: RefreshCw, label: 'Berulang' },
];

export function Sidebar() {
  const pathname = usePathname();
  const { currentUser, logout, sidebarOpen, toggleSidebar } = useStore();

  return (
    <>
      {/* Mobile overlay */}
      {sidebarOpen && (
        <div className={styles.overlay} onClick={toggleSidebar} />
      )}

      {/* Sidebar */}
      <aside className={cn(styles.sidebar, sidebarOpen && styles.open)}>
        <div className={styles.container}>
          {/* Header */}
          <div className={styles.header}>
            <div className={styles.logoContainer}>
              <Image src={logoImg} alt="CoCo" width={40} height={40} />
              <span className={styles.logo}>CoCo</span>
            </div>
            <button onClick={toggleSidebar} className={styles.closeBtn}>
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* User info */}
          {currentUser && (
            <div className={styles.userInfo}>
              <div className={styles.avatar}>
                {currentUser.name.charAt(0)}
              </div>
              <div>
                <p className={styles.userName}>{currentUser.name}</p>
                <p className={styles.userRole}>{currentUser.role}</p>
              </div>
            </div>
          )}

          {/* Navigation */}
          <nav className={styles.nav}>
            {menuItems.map((item) => {
              const isActive = pathname === item.href;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => window.innerWidth < 1024 && toggleSidebar()}
                  className={cn(styles.navItem, isActive && styles.active)}
                >
                  <item.icon className="w-5 h-5" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>

          {/* Footer */}
          <div className={styles.footer}>
            <Link href="/settings" className={styles.navItem}>
              <Settings className="w-5 h-5" />
              <span>Pengaturan</span>
            </Link>
            <button onClick={logout} className={cn(styles.navItem, styles.logout)}>
              <LogOut className="w-5 h-5" />
              <span>Keluar</span>
            </button>
          </div>
        </div>
      </aside>
    </>
  );
}
