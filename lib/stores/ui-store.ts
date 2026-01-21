import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ProjectSettings {
  name?: string
  color?: string
}

interface UIState {
  favorites: number[]
  projectSettings: Record<number, ProjectSettings>
  soundEnabled: boolean
  // Track when ports were first seen (for uptime calculation)
  portStartTimes: Record<number, number>
  toggleFavorite: (port: number) => void
  setProjectSetting: (port: number, settings: ProjectSettings) => void
  toggleSound: () => void
  recordPortSeen: (port: number) => void
  clearPortStartTime: (port: number) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set, get) => ({
      favorites: [],
      projectSettings: {},
      soundEnabled: false,
      portStartTimes: {},

      toggleFavorite: (port: number) =>
        set((state) => ({
          favorites: state.favorites.includes(port)
            ? state.favorites.filter((p) => p !== port)
            : [...state.favorites, port],
        })),

      setProjectSetting: (port: number, settings: ProjectSettings) =>
        set((state) => ({
          projectSettings: {
            ...state.projectSettings,
            [port]: {
              ...state.projectSettings[port],
              ...settings,
            },
          },
        })),

      toggleSound: () =>
        set((state) => ({
          soundEnabled: !state.soundEnabled,
        })),

      recordPortSeen: (port: number) => {
        const current = get().portStartTimes[port]
        // Only set if not already tracked
        if (!current) {
          set((state) => ({
            portStartTimes: {
              ...state.portStartTimes,
              [port]: Date.now(),
            },
          }))
        }
      },

      clearPortStartTime: (port: number) =>
        set((state) => {
          const { [port]: _, ...rest } = state.portStartTimes
          return { portStartTimes: rest }
        }),
    }),
    {
      name: 'localhost-manager-ui',
    }
  )
)

// Selectors for specific values to prevent unnecessary re-renders
export const useFavorites = () => useUIStore((state) => state.favorites)
export const useAllProjectSettings = () =>
  useUIStore((state) => state.projectSettings)
export const useProjectSettings = (port: number) =>
  useUIStore((state) => state.projectSettings[port])
export const useToggleFavorite = () => useUIStore((state) => state.toggleFavorite)
export const useSetProjectSetting = () => useUIStore((state) => state.setProjectSetting)
export const useSoundEnabled = () => useUIStore((state) => state.soundEnabled)
export const useToggleSound = () => useUIStore((state) => state.toggleSound)
export const usePortStartTimes = () => useUIStore((state) => state.portStartTimes)
export const useRecordPortSeen = () => useUIStore((state) => state.recordPortSeen)
export const useClearPortStartTime = () => useUIStore((state) => state.clearPortStartTime)
