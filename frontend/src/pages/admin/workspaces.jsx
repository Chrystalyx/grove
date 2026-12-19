import React, { useState, useEffect } from 'react'
import WorkspaceList from '@/components/admin/workspaces/workspaceList'
import TaskView from '@/components/admin/tasks/taskView'
import { workspaceService } from '@/services/index'

export default function WorkspacesPage({
  selectedWorkspace: controlledWorkspace,
  setSelectedWorkspace: setControlledWorkspace,
  taskViewMode: controlledViewMode,
  setTaskViewMode: setControlledViewMode,
}) {
  const [internalWorkspace, setInternalWorkspace] = useState(null)
  const [internalViewMode, setInternalViewMode] = useState('kanban')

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

  if (!selectedWorkspace) {
    return (
      <WorkspaceList
        onSelectWorkspace={(ws) => setSelectedWorkspace(ws)}
      />
    )
  }

  return (
    <TaskView
      workspace={selectedWorkspace}
      onBack={() => {
        const url = new URL(window.location.href)
        url.searchParams.delete('workspaceId')
        url.searchParams.delete('ticketId')
        window.history.replaceState({}, '', `${url.pathname}${url.search}${url.hash}`)
        setSelectedWorkspace(null)
      }}
      viewMode={taskViewMode}
      onChangeViewMode={(mode) => setTaskViewMode(mode)}
    />
  )
}
