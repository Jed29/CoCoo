'use client';

import { X } from 'lucide-react';
import { useEffect } from 'react';
import Image, { StaticImageData } from 'next/image';
import styles from '@/shared/styles/Modal.module.css';

interface ModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  children: React.ReactNode;
  size?: 'sm' | 'md' | 'lg';
  headerImage?: StaticImageData;
}

export function Modal({ isOpen, onClose, title, children, size = 'md', headerImage }: ModalProps) {
  useEffect(() => {
    if (isOpen) {
      document.body.style.overflow = 'hidden';
    } else {
      document.body.style.overflow = 'unset';
    }

    return () => {
      document.body.style.overflow = 'unset';
    };
  }, [isOpen]);

  if (!isOpen) return null;

  const sizeClass = {
    sm: styles.sizeSm,
    md: styles.sizeMd,
    lg: styles.sizeLg,
  }[size];

  return (
    <div className={styles.overlay} onClick={onClose}>
      <div
        className={`${styles.modal} ${sizeClass}`}
        onClick={(e) => e.stopPropagation()}
      >
        {headerImage ? (
          <div className={styles.bannerHeader}>
            <Image
              src={headerImage}
              alt={title}
              fill
              className={styles.bannerImg}
              priority
            />
            <div className={styles.bannerOverlay} />
            <div className={styles.bannerTitleRow}>
              <h2 className={styles.bannerTitle}>{title}</h2>
              <button onClick={onClose} className={styles.bannerCloseBtn}>
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>
        ) : (
          <div className={styles.header}>
            <h2 className={styles.title}>{title}</h2>
            <button onClick={onClose} className={styles.closeBtn}>
              <X className="w-5 h-5" />
            </button>
          </div>
        )}
        <div className={styles.content}>{children}</div>
      </div>
    </div>
  );
}
