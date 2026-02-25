'use client';

import { Card, CardHeader, Button } from '@/shared/components';
import { useStore } from '@/store/useStore';
import styles from './settings.module.css';

export default function SettingsPage() {
  const { currentUser, logout } = useStore();

  return (
    <div className={styles.container}>
      <div className={styles.header}>
        <h1 className={styles.title}>Pengaturan</h1>
        <p className={styles.subtitle}>Kelola pengaturan akun dan aplikasi</p>
      </div>

      <div className={styles.grid}>
        {/* Profile */}
        <Card>
          <CardHeader title="Profil" subtitle="Informasi akun Anda" />
          <div className={styles.profileInfo}>
            <div className={styles.avatar}>
              {currentUser?.name.charAt(0) || 'U'}
            </div>
            <div>
              <p className={styles.name}>{currentUser?.name || 'User'}</p>
              <p className={styles.email}>{currentUser?.email || 'email@example.com'}</p>
              <p className={styles.role}>{currentUser?.role || 'member'}</p>
            </div>
          </div>
        </Card>

        {/* App Info */}
        <Card>
          <CardHeader title="Tentang Aplikasi" subtitle="Informasi aplikasi" />
          <div className={styles.memberList}>
            <p style={{ fontSize: '14px', color: '#6b7280' }}>CoCo — Aplikasi Keuangan Keluarga</p>
          </div>
        </Card>

        {/* Actions */}
        <Card>
          <CardHeader title="Aksi" />
          <div className={styles.actions}>
            <Button variant="danger" onClick={logout}>
              Keluar dari Akun
            </Button>
          </div>
        </Card>
      </div>
    </div>
  );
}
