import React, { useState } from 'react'
import TaskView from '@/components/admin/tasks/taskView'

export default function TasksPage({
  workspace = null,
  onBack = () => {},
  viewMode: controlledViewMode,
  onChangeViewMode: setControlledViewMode,
}) {
  const [internalViewMode, setInternalViewMode] = useState('kanban')
  const viewMode = controlledViewMode !== undefined ? controlledViewMode : internalViewMode
  const setViewMode = setControlledViewMode || setInternalViewMode

  return (
    <TaskView
      workspace={workspace}
      onBack={onBack}
      viewMode={viewMode}
      onChangeViewMode={setViewMode}
    />
  )
}
