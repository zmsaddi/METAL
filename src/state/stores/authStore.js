/**
 * Auth Store
 * Manages authentication and user session state
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// Session timeout in milliseconds (10 minutes)
const SESSION_TIMEOUT = 10 * 60 * 1000;

export const useAuthStore = create(
  persist(
    (set, get) => ({
      // User state
      currentUser: null,
      isAuthenticated: false,

      // Session state
      sessionStart: null,
      lastActivity: null,
      sessionTimeout: SESSION_TIMEOUT,

      // Actions - Authentication
      login: (username, password) => {
        // Get users from localStorage (for demo - will use DB later)
        const users = JSON.parse(localStorage.getItem('users') || '[]');
        const user = users.find(
          u => u.username === username && u.password === password
        );

        if (user) {
          const now = Date.now();
          set({
            currentUser: {
              id: user.id,
              username: user.username,
              role: user.role || 'admin',
              email: user.email,
            },
            isAuthenticated: true,
            sessionStart: now,
            lastActivity: now,
          });
          return { success: true };
        }

        return { success: false, error: 'اسم المستخدم أو كلمة المرور غير صحيحة' };
      },

      logout: () => {
        set({
          currentUser: null,
          isAuthenticated: false,
          sessionStart: null,
          lastActivity: null,
        });
      },

      // Actions - Session Management
      updateActivity: () => {
        set({
          lastActivity: Date.now(),
        });
      },

      checkSession: () => {
        const state = get();
        if (!state.isAuthenticated) return false;

        const now = Date.now();
        const timeSinceActivity = now - (state.lastActivity || 0);

        if (timeSinceActivity > state.sessionTimeout) {
          get().logout();
          return false;
        }

        return true;
      },

      extendSession: () => {
        set({
          lastActivity: Date.now(),
        });
      },

      setSessionTimeout: timeout => {
        set({
          sessionTimeout: timeout,
        });
      },

      // Getters
      getUser: () => get().currentUser,

      getUserId: () => get().currentUser?.id,

      getUserRole: () => get().currentUser?.role,

      isAdmin: () => get().currentUser?.role === 'admin',

      getSessionDuration: () => {
        const state = get();
        if (!state.sessionStart) return 0;
        return Date.now() - state.sessionStart;
      },

      getTimeUntilTimeout: () => {
        const state = get();
        if (!state.lastActivity) return 0;
        const elapsed = Date.now() - state.lastActivity;
        return Math.max(0, state.sessionTimeout - elapsed);
      },
    }),
    {
      name: 'auth-storage',
      partialize: state => ({
        currentUser: state.currentUser,
        isAuthenticated: state.isAuthenticated,
        sessionStart: state.sessionStart,
        lastActivity: state.lastActivity,
        sessionTimeout: state.sessionTimeout,
      }),
    }
  )
);

export default useAuthStore;
