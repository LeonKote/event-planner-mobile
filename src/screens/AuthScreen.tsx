import React, { useState } from 'react';
import styles from './AuthScreen.module.css';
import { authService } from '../services/auth';

interface AuthScreenProps {
  onLogin: () => void;
}

export default function AuthScreen({ onLogin }: AuthScreenProps) {
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) return;

    setError(null);
    setIsLoading(true);

    try {
      if (isLogin) {
        await authService.login(email, password);
      } else {
        await authService.register(email, password);
      }
      onLogin();
    } catch (err: any) {
      setError(err.message || 'Произошла ошибка');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className={styles.container}>
      <div className={styles.card}>
        <div className={styles.header}>
          <h1 className={styles.title}>{isLogin ? 'С возвращением' : 'Создание аккаунта'}</h1>
          <p className={styles.subtitle}>
            {isLogin ? 'Войдите в свой аккаунт для продолжения' : 'Зарегистрируйтесь для начала работы'}
          </p>
        </div>
        
        <form className={styles.form} onSubmit={handleSubmit}>
          {error && <div className={styles.error}>{error}</div>}
          
          <div className={styles.inputGroup}>
            <label className={styles.label}>Email</label>
            <input 
              type="email" 
              className={styles.input} 
              placeholder="example@mail.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
          </div>
          
          <div className={styles.inputGroup}>
            <label className={styles.label}>Пароль</label>
            <input 
              type="password" 
              className={styles.input} 
              placeholder="Введите пароль"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
            />
          </div>
          
          <button type="submit" className={styles.submitBtn} disabled={isLoading}>
            {isLoading ? 'Загрузка...' : isLogin ? 'Войти' : 'Зарегистрироваться'}
          </button>
        </form>
        
        <div className={styles.footer}>
          {isLogin ? (
            <>Нет аккаунта? <button className={styles.link} onClick={() => setIsLogin(false)}>Создать</button></>
          ) : (
            <>Уже есть аккаунт? <button className={styles.link} onClick={() => setIsLogin(true)}>Войти</button></>
          )}
        </div>
      </div>
    </div>
  );
}
