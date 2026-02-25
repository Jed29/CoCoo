'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import { Mail, Lock, Eye, EyeOff, PieChart, TrendingUp, Wallet } from 'lucide-react';
import { Button, Input } from '@/shared/components';
import { useAuth } from '../hooks/useAuth';
import styles from '../styles/Auth.module.css';

export function LoginForm() {
  const { login, isLoading, error, clearError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    email: '',
    password: '',
  });

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    await login(formData.email, formData.password);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    clearError();
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  return (
    <div className={styles.container}>
      {/* Left Side - Form */}
      <div className={styles.formSide}>
        <div className={styles.formWrapper}>
          <div className={styles.formHeader}>
            <h2 className={styles.title}>Selamat Datang Kembali</h2>
            <p className={styles.subtitle}>Masuk untuk mengelola keuangan keluarga</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {error && <div className={styles.error}>{error}</div>}

            <Input
              label="Email"
              type="email"
              name="email"
              placeholder="email@example.com"
              value={formData.email}
              onChange={handleChange}
              icon={<Mail className="w-4 h-4" />}
              required
            />

            <div className={styles.passwordWrapper}>
              <Input
                label="Password"
                type={showPassword ? 'text' : 'password'}
                name="password"
                placeholder="Masukkan password"
                value={formData.password}
                onChange={handleChange}
                icon={<Lock className="w-4 h-4" />}
                required
              />
              <button
                type="button"
                className={styles.eyeButton}
                onClick={() => setShowPassword(!showPassword)}
              >
                {showPassword ? (
                  <EyeOff className="w-4 h-4" />
                ) : (
                  <Eye className="w-4 h-4" />
                )}
              </button>
            </div>

            <Button type="submit" fullWidth disabled={isLoading}>
              {isLoading ? 'Memproses...' : 'Masuk'}
            </Button>
          </form>

          <div className={styles.demo}>
            <p className={styles.demoTitle}>Demo Account:</p>
            <p>Email: suami@keluarga.com</p>
            <p>Password: password123</p>
          </div>
        </div>
      </div>

      {/* Right Side - Branding */}
      <div className={styles.brandSide}>
        <div className={styles.brandContent}>
          <div className={styles.logoImage}>
            <Image
              src="/logo.png"
              alt="CoCo Logo"
              width={220}
              height={220}
              priority
            />
          </div>

          <div className={styles.features}>
            <div className={styles.featureItem}>
              <div className={styles.featureIcon}>
                <PieChart className="w-5 h-5" />
              </div>
              <div className={styles.featureInfo}>
                <h3>Laporan Visual</h3>
                <p>Lihat pengeluaran dengan grafik interaktif</p>
              </div>
            </div>
            <div className={styles.featureItem}>
              <div className={styles.featureIcon}>
                <TrendingUp className="w-5 h-5" />
              </div>
              <div className={styles.featureInfo}>
                <h3>Tracking Budget</h3>
                <p>Pantau budget dan capai target finansial</p>
              </div>
            </div>
            <div className={styles.featureItem}>
              <div className={styles.featureIcon}>
                <Wallet className="w-5 h-5" />
              </div>
              <div className={styles.featureInfo}>
                <h3>Multi Rekening</h3>
                <p>Kelola berbagai rekening dalam satu tempat</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
