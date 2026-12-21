import React, { useState, useEffect } from 'react'
import { ArrowLeft, Ticket, Layers } from 'lucide-react'
import WorkspaceList from '@/components/admin/workspaces/workspaceList'
import TaskView from '@/components/admin/tasks/taskView'
import SdlcView from '@/components/admin/sdlc/sdlcView'
import { workspaceService } from '@/services/index'

export default function WorkspacesPage({
  selectedWorkspace: controlledWorkspace,
  setSelectedWorkspace: setControlledWorkspace,
  taskViewMode: controlledViewMode,
  setTaskViewMode: setControlledViewMode,
}) {
  const [internalWorkspace, setInternalWorkspace] = useState(null)
  const [internalViewMode, setInternalViewMode] = useState('kanban')
  const [workspaceTab, setWorkspaceTab] = useState(() => {
    const params = new URLSearchParams(window.location.search || '')
    return params.get('tab') === 'sdlc' ? 'sdlc' : 'tickets'
  })

  const selectedWorkspace =
    controlledWorkspace !== undefined ? controlledWorkspace : internalWorkspace
  const setSelectedWorkspace = setControlledWorkspace || setInternalWorkspace

  const taskViewMode =
    controlledViewMode !== undefined ? controlledViewMode : internalViewMode
  const setTaskViewMode = setControlledViewMode || setInternalViewMode

  // Auto-select workspace when arriving via email deep-link (?workspaceId=...&ticketId=...)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search || '')
    const wsId = params.get('workspaceId')
    if (!wsId || selectedWorkspace?.id === wsId) return

    let active = true
    workspaceService
      .getWorkspaceById(wsId)
      .then((res) => {
        if (!active) return
        const ws = res?.data || res
        if (ws && ws.id) {
          setSelectedWorkspace(ws)
        }
      })
      .catch(() => {})

    return () => {
      active = false
    }
  }, [selectedWorkspace?.id, setSelectedWorkspace])

  const handleBack = () => {
    const url = new URL(window.location.href)
    url.searchParams.delete('workspaceId')
    url.searchParams.delete('ticketId')
    url.searchParams.delete('tab')
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
    setSelectedWorkspace(null)
  }

  const switchTab = (tab) => {
    setWorkspaceTab(tab)
    const url = new URL(window.location.href)
    if (tab === 'sdlc') {
      url.searchParams.set('tab', 'sdlc')
    } else {
      url.searchParams.delete('tab')
    }
    window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
  }

  if (!selectedWorkspace) {
    return (
      <WorkspaceList
        onSelectWorkspace={(ws) => {
          setWorkspaceTab('tickets')
          setSelectedWorkspace(ws)
        }}
      />
    )
  }

  return (
    <div className="space-y-5">
      {/* Top-Level Workspace Hub Switcher */}
      <div className="flex flex-wrap items-center justify-between gap-3 max-w-[1440px] mx-auto">
        <div className="inline-flex p-1 rounded-xl bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800">
          <button
            type="button"
            onClick={() => switchTab('tickets')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              workspaceTab === 'tickets'
                ? 'bg-white dark:bg-zinc-800 text-zinc-900 dark:text-white shadow-2xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Ticket className="w-3.5 h-3.5" />
            <span>Tickets</span>
          </button>
          <button
            type="button"
            onClick={() => switchTab('sdlc')}
            className={`inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${
              workspaceTab === 'sdlc'
                ? 'bg-white dark:bg-zinc-800 text-emerald-700 dark:text-emerald-400 shadow-2xs'
                : 'text-zinc-500 hover:text-zinc-800 dark:hover:text-zinc-200'
            }`}
          >
            <Layers className="w-3.5 h-3.5" />
            <span>SDLC &amp; Docs</span>
          </button>
        </div>

        {workspaceTab === 'sdlc' && (
          <button
            type="button"
            onClick={handleBack}
            className="inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-semibold rounded-xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to Workspaces</span>
          </button>
        )}
      </div>

      {workspaceTab === 'sdlc' ? (
        <SdlcView
          workspace={selectedWorkspace}
          onOpenTicketBoard={() => switchTab('tickets')}
        />
      ) : (
        <TaskView
          workspace={selectedWorkspace}
          onBack={handleBack}
          viewMode={taskViewMode}
          onChangeViewMode={(mode) => setTaskViewMode(mode)}
        />
      )}
    </div>
  )
}
