import { create } from 'zustand'
import { persist } from 'zustand/middleware'

interface ProjectSettings {
  name?: string
  color?: string
}

interface UIState {
  favorites: number[]
  projectSettings: Record<number, ProjectSettings>
  toggleFavorite: (port: number) => void
  setProjectSetting: (port: number, settings: ProjectSettings) => void
}

export const useUIStore = create<UIState>()(
  persist(
    (set) => ({
      favorites: [],
      projectSettings: {},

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
