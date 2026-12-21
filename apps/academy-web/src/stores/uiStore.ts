import { create } from 'zustand'
import { devtools, persist } from 'zustand/middleware'

interface UIState {
  sidebarOpen: boolean
  mobileMenuOpen: boolean
  activeModal: string | null
  theme: 'dark'
  commandPaletteOpen: boolean
  toggleSidebar: () => void
  setSidebarOpen: (open: boolean) => void
  toggleMobileMenu: () => void
  openModal: (id: string) => void
  closeModal: () => void
  toggleCommandPalette: () => void
}

export const useUIStore = create<UIState>()(
  devtools(
    persist(
      (set) => ({
        sidebarOpen: true,
        mobileMenuOpen: false,
        activeModal: null,
        theme: 'dark' as const,
        commandPaletteOpen: false,

        toggleSidebar: () =>
          set((state) => ({ sidebarOpen: !state.sidebarOpen }), false, 'ui/toggleSidebar'),

        setSidebarOpen: (open) =>
          set({ sidebarOpen: open }, false, 'ui/setSidebarOpen'),

        toggleMobileMenu: () =>
          set((state) => ({ mobileMenuOpen: !state.mobileMenuOpen }), false, 'ui/toggleMobileMenu'),

        openModal: (id) =>
          set({ activeModal: id }, false, 'ui/openModal'),

        closeModal: () =>
          set({ activeModal: null }, false, 'ui/closeModal'),

        toggleCommandPalette: () =>
          set((state) => ({ commandPaletteOpen: !state.commandPaletteOpen }), false, 'ui/toggleCommandPalette'),
      }),
      {
        name: 'achizzyfx-ui',
        partialize: (state) => ({
          sidebarOpen: state.sidebarOpen,
        }),
      },
    ),
    { name: 'ui-store' },
  ),
)
