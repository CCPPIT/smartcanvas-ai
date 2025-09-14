import { create } from 'zustand'
import { devtools, subscribeWithSelector } from 'zustand/middleware'

export interface CanvasElement {
  id: string
  type: 'text' | 'image' | 'shape' | 'icon'
  x: number
  y: number
  width: number
  height: number
  rotation: number
  opacity: number
  zIndex: number
  data: any
  isLocked: boolean
  isVisible: boolean
}

export interface CanvasProject {
  id: string
  title: string
  width: number
  height: number
  elements: CanvasElement[]
  backgroundColor: string
  gridEnabled: boolean
  snapEnabled: boolean
}

interface CanvasStore {
  // Current project
  currentProject: CanvasProject | null

  // Selected elements
  selectedElements: string[]

  // Canvas settings
  zoom: number
  panX: number
  panY: number

  // UI state
  activeToolId: string
  isGridVisible: boolean
  isRulerVisible: boolean

  // History
  history: CanvasProject[]
  historyIndex: number

  // Actions
  setCurrentProject: (project: CanvasProject) => void
  addElement: (element: Omit<CanvasElement, 'id' | 'zIndex'>) => void
  updateElement: (id: string, updates: Partial<CanvasElement>) => void
  deleteElement: (id: string) => void
  selectElement: (id: string, multi?: boolean) => void
  deselectAll: () => void
  setZoom: (zoom: number) => void
  setPan: (x: number, y: number) => void
  setActiveTool: (toolId: string) => void
  toggleGrid: () => void
  toggleRuler: () => void
  undo: () => void
  redo: () => void
  addToHistory: () => void
}

export const useCanvasStore = create<CanvasStore>()(
  devtools(
    subscribeWithSelector((set, get) => ({
      // Initial state
      currentProject: null,
      selectedElements: [],
      zoom: 1,
      panX: 0,
      panY: 0,
      activeToolId: 'select',
      isGridVisible: true,
      isRulerVisible: true,
      history: [],
      historyIndex: -1,

      // Actions
      setCurrentProject: (project) => {
        set({ currentProject: project })
        get().addToHistory()
      },

      addElement: (elementData) => {
        const currentProject = get().currentProject
        if (!currentProject) return

        const newElement: CanvasElement = {
          ...elementData,
          id: `element_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`,
          zIndex: currentProject.elements.length,
        }

        const updatedProject = {
          ...currentProject,
          elements: [...currentProject.elements, newElement],
        }

        set({ currentProject: updatedProject })
        get().addToHistory()
      },

      updateElement: (id, updates) => {
        const currentProject = get().currentProject
        if (!currentProject) return

        const updatedProject = {
          ...currentProject,
          elements: currentProject.elements.map(el =>
            el.id === id ? { ...el, ...updates } : el
          ),
        }

        set({ currentProject: updatedProject })
      },

      deleteElement: (id) => {
        const currentProject = get().currentProject
        if (!currentProject) return

        const updatedProject = {
          ...currentProject,
          elements: currentProject.elements.filter(el => el.id !== id),
        }

        set({
          currentProject: updatedProject,
          selectedElements: get().selectedElements.filter(elId => elId !== id)
        })
        get().addToHistory()
      },

      selectElement: (id, multi = false) => {
        if (multi) {
          const selected = get().selectedElements
          const newSelected = selected.includes(id)
            ? selected.filter(elId => elId !== id)
            : [...selected, id]
          set({ selectedElements: newSelected })
        } else {
          set({ selectedElements: [id] })
        }
      },

      deselectAll: () => set({ selectedElements: [] }),

      setZoom: (zoom) => set({ zoom: Math.max(0.1, Math.min(5, zoom)) }),

      setPan: (x, y) => set({ panX: x, panY: y }),

      setActiveTool: (toolId) => set({ activeToolId: toolId }),

      toggleGrid: () => set((state) => ({ isGridVisible: !state.isGridVisible })),

      toggleRuler: () => set((state) => ({ isRulerVisible: !state.isRulerVisible })),

      addToHistory: () => {
        const { currentProject, history, historyIndex } = get()
        if (!currentProject) return

        const newHistory = history.slice(0, historyIndex + 1)
        newHistory.push(JSON.parse(JSON.stringify(currentProject)))

        // Keep only last 50 states
        if (newHistory.length > 50) {
          newHistory.shift()
        }

        set({
          history: newHistory,
          historyIndex: newHistory.length - 1
        })
      },

      undo: () => {
        const { history, historyIndex } = get()
        if (historyIndex > 0) {
          const previousProject = history[historyIndex - 1]
          set({
            currentProject: previousProject,
            historyIndex: historyIndex - 1
          })
        }
      },

      redo: () => {
        const { history, historyIndex } = get()
        if (historyIndex < history.length - 1) {
          const nextProject = history[historyIndex + 1]
          set({
            currentProject: nextProject,
            historyIndex: historyIndex + 1
          })
        }
      },
    })),
    { name: 'canvas-store' }
  )
)
