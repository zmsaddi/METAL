/**
 * UI Store
 * Manages UI-related state (theme, language, notifications, etc.)
 */

import { create } from 'zustand';
import { persist } from 'zustand/middleware';

export const useUIStore = create(
  persist(
    (set, get) => ({
      // Theme
      themeMode: 'light',
      direction: 'rtl',

      // Language
      language: 'ar',

      // Notifications
      notifications: [],
      notificationCount: 0,

      // UI State
      sidebarOpen: false,
      mobileDrawerOpen: false,
      userMenuAnchor: null,

      // Loading States
      globalLoading: false,
      loadingMessage: '',

      // Snackbar
      snackbar: {
        open: false,
        message: '',
        severity: 'info', // 'success', 'error', 'warning', 'info'
        duration: 6000,
      },

      // Actions - Theme
      setThemeMode: mode =>
        set({
          themeMode: mode,
        }),

      toggleThemeMode: () =>
        set(state => ({
          themeMode: state.themeMode === 'light' ? 'dark' : 'light',
        })),

      setDirection: dir =>
        set({
          direction: dir,
        }),

      // Actions - Language
      setLanguage: lang => {
        document.documentElement.lang = lang;
        document.documentElement.dir = lang === 'ar' ? 'rtl' : 'ltr';
        set({
          language: lang,
          direction: lang === 'ar' ? 'rtl' : 'ltr',
        });
      },

      // Actions - Notifications
      addNotification: notification =>
        set(state => ({
          notifications: [
            ...state.notifications,
            {
              id: Date.now(),
              timestamp: new Date().toISOString(),
              read: false,
              ...notification,
            },
          ],
          notificationCount: state.notificationCount + 1,
        })),

      markNotificationRead: id =>
        set(state => ({
          notifications: state.notifications.map(n =>
            n.id === id ? { ...n, read: true } : n
          ),
          notificationCount: Math.max(0, state.notificationCount - 1),
        })),

      clearNotifications: () =>
        set({
          notifications: [],
          notificationCount: 0,
        }),

      // Actions - UI State
      setSidebarOpen: open =>
        set({
          sidebarOpen: open,
        }),

      toggleSidebar: () =>
        set(state => ({
          sidebarOpen: !state.sidebarOpen,
        })),

      setMobileDrawerOpen: open =>
        set({
          mobileDrawerOpen: open,
        }),

      toggleMobileDrawer: () =>
        set(state => ({
          mobileDrawerOpen: !state.mobileDrawerOpen,
        })),

      setUserMenuAnchor: anchor =>
        set({
          userMenuAnchor: anchor,
        }),

      // Actions - Loading
      setGlobalLoading: (loading, message = '') =>
        set({
          globalLoading: loading,
          loadingMessage: message,
        }),

      // Actions - Snackbar
      showSnackbar: (message, severity = 'info', duration = 6000) =>
        set({
          snackbar: {
            open: true,
            message,
            severity,
            duration,
          },
        }),

      hideSnackbar: () =>
        set(state => ({
          snackbar: {
            ...state.snackbar,
            open: false,
          },
        })),

      showSuccess: message =>
        get().showSnackbar(message, 'success'),

      showError: message =>
        get().showSnackbar(message, 'error', 8000),

      showWarning: message =>
        get().showSnackbar(message, 'warning'),

      showInfo: message =>
        get().showSnackbar(message, 'info'),
    }),
    {
      name: 'ui-storage',
      partialize: state => ({
        themeMode: state.themeMode,
        direction: state.direction,
        language: state.language,
        sidebarOpen: state.sidebarOpen,
      }),
    }
  )
);

export default useUIStore;
