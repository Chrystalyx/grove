import React, { useState } from 'react'
import WorkspaceList from '@/components/admin/workspaces/workspaceList'
import TaskView from '@/components/admin/tasks/taskView'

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
      onBack={() => setSelectedWorkspace(null)}
      viewMode={taskViewMode}
      onChangeViewMode={(mode) => setTaskViewMode(mode)}
    />
  )
}
