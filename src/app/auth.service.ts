import { Injectable, signal } from '@angular/core';
import { User } from './types';
import { getBaseUrl } from './utils';

@Injectable({
  providedIn: 'root'
})
export class AuthService {
  currentUser = signal<User | null>(null);

  constructor() {
    // Check local storage for persisted user (mock)
    if (typeof localStorage !== 'undefined') {
      const user = localStorage.getItem('user');
      if (user) {
        this.currentUser.set(JSON.parse(user));
      }
    }
  }

  async login(identifier: string, role: string, password?: string, otp?: string) {
    const baseUrl = getBaseUrl(typeof window !== 'undefined');
    const res = await fetch(`${baseUrl}/api/auth/login`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ identifier, role, password, otp })
    });
    const data = await res.json();
    if (data.user) {
      this.currentUser.set(data.user);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
    }
    return data;
  }

  async sendOtp(mobile: string) {
    const baseUrl = getBaseUrl(typeof window !== 'undefined');
    const res = await fetch(`${baseUrl}/api/auth/send-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile })
    });
    return await res.json();
  }

  async sendEmailOtp(email: string) {
    const baseUrl = getBaseUrl(typeof window !== 'undefined');
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 30000); // 30s timeout

    try {
      const res = await fetch(`${baseUrl}/api/auth/send-email-otp`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ email }),
        signal: controller.signal
      });
      clearTimeout(timeoutId);
      return await res.json();
    } catch (err) {
      clearTimeout(timeoutId);
      throw err;
    }
  }

  async verifyOtp(mobile: string, otp: string) {
    const baseUrl = getBaseUrl(typeof window !== 'undefined');
    const res = await fetch(`${baseUrl}/api/auth/verify-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ mobile, otp })
    });
    return await res.json();
  }

  async verifyEmailOtp(email: string, otp: string) {
    const baseUrl = getBaseUrl(typeof window !== 'undefined');
    const res = await fetch(`${baseUrl}/api/auth/verify-email-otp`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ email, otp })
    });
    return await res.json();
  }

  async register(userData: Partial<User> & { password?: string; services?: string; documentImage?: string }) {
    const baseUrl = getBaseUrl(typeof window !== 'undefined');
    const res = await fetch(`${baseUrl}/api/auth/register`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(userData)
    });
    const data = await res.json();
    if (data.user) {
      this.currentUser.set(data.user);
      if (typeof localStorage !== 'undefined') {
        localStorage.setItem('user', JSON.stringify(data.user));
      }
    }
    return data;
  }

  logout() {
    this.currentUser.set(null);
    if (typeof localStorage !== 'undefined') {
      localStorage.removeItem('user');
    }
  }
}
