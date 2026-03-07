'use client';

import { useState } from 'react';
import Link from 'next/link';
import Image from 'next/image';
import logoImg from '@/assets/images/logo.png';
import { User, Mail, Lock, Eye, EyeOff, Users, Shield, Wallet } from 'lucide-react';
import { Button, Input } from '@/shared/components';
import { useAuth } from '../hooks/useAuth';
import styles from '../styles/Auth.module.css';

export function RegisterForm() {
  const { register, isLoading, error, clearError } = useAuth();
  const [showPassword, setShowPassword] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    password: '',
    confirmPassword: '',
  });
  const [validationError, setValidationError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setValidationError(null);

    if (formData.password !== formData.confirmPassword) {
      setValidationError('Password tidak cocok');
      return;
    }

    if (formData.password.length < 6) {
      setValidationError('Password minimal 6 karakter');
      return;
    }

    await register(formData.name, formData.email, formData.password);
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    clearError();
    setValidationError(null);
    setFormData((prev) => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const displayError = error || validationError;

  return (
    <div className={styles.container}>
      {/* Left Side - Branding */}
      <div className={styles.brandSide}>
        <div className={styles.brandContent}>
          <div className={styles.logoImage}>
            <Image
              src={logoImg}
              alt="CoCo Logo"
              width={220}
              height={220}
              priority
            />
          </div>

          <div className={styles.features}>
            <div className={styles.featureItem}>
              <div className={styles.featureIcon}>
                <Users className="w-5 h-5" />
              </div>
              <div className={styles.featureInfo}>
                <h3>Multi User</h3>
                <p>Ajak pasangan untuk mencatat bersama</p>
              </div>
            </div>
            <div className={styles.featureItem}>
              <div className={styles.featureIcon}>
                <Shield className="w-5 h-5" />
              </div>
              <div className={styles.featureInfo}>
                <h3>Data Aman</h3>
                <p>Privasi data keluarga terjaga</p>
              </div>
            </div>
            <div className={styles.featureItem}>
              <div className={styles.featureIcon}>
                <Wallet className="w-5 h-5" />
              </div>
              <div className={styles.featureInfo}>
                <h3>Gratis Selamanya</h3>
                <p>Tidak ada biaya tersembunyi</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Right Side - Form */}
      <div className={styles.formSide}>
        <div className={styles.formWrapper}>
          <div className={styles.formHeader}>
            <h2 className={styles.title}>Buat Akun Baru</h2>
            <p className={styles.subtitle}>Mulai kelola keuangan keluarga bersama</p>
          </div>

          <form onSubmit={handleSubmit} className={styles.form}>
            {displayError && <div className={styles.error}>{displayError}</div>}

            <Input
              label="Nama Lengkap"
              type="text"
              name="name"
              placeholder="Masukkan nama lengkap"
              value={formData.name}
              onChange={handleChange}
              icon={<User className="w-4 h-4" />}
              required
            />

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
                placeholder="Minimal 6 karakter"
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

            <Input
              label="Konfirmasi Password"
              type={showPassword ? 'text' : 'password'}
              name="confirmPassword"
              placeholder="Ulangi password"
              value={formData.confirmPassword}
              onChange={handleChange}
              icon={<Lock className="w-4 h-4" />}
              required
            />

            <Button type="submit" fullWidth disabled={isLoading}>
              {isLoading ? 'Memproses...' : 'Daftar'}
            </Button>
          </form>

          <div className={styles.footer}>
            <p>
              Sudah punya akun?{' '}
              <Link href="/login" className={styles.link}>
                Masuk disini
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
