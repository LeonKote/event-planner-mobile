import React, { useState } from 'react';
import { ChevronLeft, MoreVertical, Download, CheckSquare, Trash2 } from 'lucide-react';
import styles from './MediaLightbox.module.css';

interface MediaLightboxProps {
  key?: string | number;
  images: string[];
  initialIndex: number;
  onClose: () => void;
  onDelete?: (index: number) => void;
}

export default function MediaLightbox({ images, initialIndex, onClose, onDelete }: MediaLightboxProps) {
  const [currentIndex, setCurrentIndex] = useState(initialIndex);
  const [showUI, setShowUI] = useState(true);
  const [showMenu, setShowMenu] = useState(false);

  const toggleUI = () => {
    setShowUI(!showUI);
    if (showMenu) setShowMenu(false);
  };

  const toggleMenu = (e: React.MouseEvent) => {
    e.stopPropagation();
    setShowMenu(!showMenu);
  };

  const handleNext = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex < images.length - 1) setCurrentIndex(currentIndex + 1);
  };

  const handlePrev = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (currentIndex > 0) setCurrentIndex(currentIndex - 1);
  };

  return (
    <div className={styles.lightboxContainer}>
      <div className={styles.imageWrapper} onClick={toggleUI}>
        <img src={images[currentIndex]} alt="" className={styles.fullImage} />
        {showUI && currentIndex > 0 && (
          <button className={styles.navLeft} onClick={handlePrev}>
            <ChevronLeft size={32} />
          </button>
        )}
        {showUI && currentIndex < images.length - 1 && (
          <button className={styles.navRight} onClick={handleNext}>
            <ChevronLeft size={32} style={{ transform: 'rotate(180deg)' }} />
          </button>
        )}
      </div>

      {showUI && (
        <>
          <div className={styles.topBar}>
            <button className={styles.iconBtn} onClick={onClose}>
              <ChevronLeft size={24} />
            </button>
            <div className={styles.menuContainer}>
              <button className={styles.iconBtn} onClick={toggleMenu}>
                <MoreVertical size={24} />
              </button>
              {showMenu && (
                <div className={styles.dropdownMenu}>
                  <button className={styles.menuItem}>
                    <Download size={18} />
                    <span>Скачать</span>
                  </button>
                  <button className={styles.menuItem}>
                    <CheckSquare size={18} />
                    <span>Выбрать</span>
                  </button>
                  <button className={`${styles.menuItem} ${styles.dangerItem}`} onClick={(e) => {
                    e.stopPropagation();
                    if (onDelete) {
                      onDelete(currentIndex);
                    }
                  }}>
                    <Trash2 size={18} />
                    <span>Удалить</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          <div className={styles.bottomBar}>
            <div className={styles.counter}>
              Фото {currentIndex + 1} из {images.length}
            </div>
          </div>
        </>
      )}
    </div>
  );
}
