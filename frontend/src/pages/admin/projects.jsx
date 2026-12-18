import React, { useState, useMemo } from 'react'
import { AlertCircle } from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { projectService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'
import {
  ProjectHeader,
  ProjectFilters,
  ProjectCard,
  ProjectEmptyState,
  ProjectAdminDetails,
  EMPTY_PROJECT_FORM,
} from '@/components/admin/projects'

export default function ProjectsAdminPage() {
  const toast = useToast()

  // Navigation views: 'catalog' | 'details'
  const [currentView, setCurrentView] = useState('catalog')
  const [selectedProjectId, setSelectedProjectId] = useState(null)

  // Catalog filters & search
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'published' | 'draft'

  const [deletingId, setDeletingId] = useState(null)

  // Fetch dynamic projects from API
  const { data: apiData, loading, error, refetch } = useApi(
    () => projectService.getAdminProjects(),
    { deps: [] }
  )

  const projects = useMemo(() => {
    return apiData?.data?.projects || apiData?.projects || []
  }, [apiData])

  // Filtered projects for the card catalog
  const filteredProjects = useMemo(() => {
    return projects.filter((project) => {
      const matchSearch =
        !searchQuery.trim() ||
        project.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.client?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.category?.toLowerCase().includes(searchQuery.toLowerCase())

      const matchStatus =
        statusFilter === 'all' || project.status === statusFilter

      return matchSearch && matchStatus
    })
  }, [projects, searchQuery, statusFilter])

  // Current active project in detail view
  const activeDetailProject = useMemo(() => {
    if (!selectedProjectId) return null
    return projects.find((p) => p.id === selectedProjectId) || null
  }, [projects, selectedProjectId])

  // Create a brand new project and open its details page immediately for inline editing
  const handleCreateNewProject = async () => {
    try {
      const placeholderTitle = `New Project Showcase ${projects.length + 1}`
      const payload = {
        title: placeholderTitle,
        category: 'Development',
        client: 'Client Name',
        industry: 'Technology',
        duration: '3 Months',
        services: 'UI/UX Design, Engineering',
        description: 'Add a concise summary of what this project accomplished...',
        challenge: 'Describe the main challenges the client was facing...',
        solution: 'Describe how Grove designed and delivered the high-performance solution...',
        process: [
          'Discovery & Research',
          'Wireframes & Prototyping',
          'Architecture & Build',
          'Testing & Deployment',
        ],
        features: [
          'Responsive & Fast Interface',
          'Seamless Workflow Integration',
          'Real-Time Analytics & Reporting',
        ],
        results: [
          'Reduced operational latency by **50%**',
          'Increased team throughput by **35%**',
        ],
        orderIndex: projects.length,
        status: 'draft',
      }

      const res = await projectService.createProject(payload)
      const created = res?.data || res
      await refetch()
      if (created?.id) {
        setSelectedProjectId(created.id)
        setCurrentView('details')
        toast.success(
          'Project Created',
          'You can now edit all content, titles, and upload images directly in-place!'
        )
      }
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to create new project')
    }
  }

  // Open details for existing project
  const handleViewDetails = (project) => {
    setSelectedProjectId(project.id)
    setCurrentView('details')
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBackToCatalog = () => {
    setCurrentView('catalog')
    setSelectedProjectId(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Direct In-Place Partial Update
  const handleUpdateProjectInline = async (partialPayload) => {
    if (!activeDetailProject) return
    try {
      await projectService.updateProject(activeDetailProject.id, partialPayload)
      toast.success('Saved', 'Project updated successfully.')
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to save changes')
      throw err
    }
  }

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return
    setDeletingId(id)
    try {
      await projectService.deleteProject(id)
      toast.success('Project Deleted', `"${title}" has been removed.`)
      refetch()
      if (currentView === 'details') {
        setCurrentView('catalog')
        setSelectedProjectId(null)
      }
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete project')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleStatus = async (project) => {
    const nextStatus = project.status === 'published' ? 'draft' : 'published'
    try {
      await projectService.updateProject(project.id, { status: nextStatus })
      toast.success(
        'Status Changed',
        `"${project.title}" is now ${nextStatus === 'published' ? 'Live / Published' : 'Draft'}.`
      )
      refetch()
    } catch (err) {
      toast.error?.('Failed to toggle status')
    }
  }

  // --- Subpage: Real In-Place Project Details & Editing ---
  if (currentView === 'details' && activeDetailProject) {
    return (
      <ProjectAdminDetails
        project={activeDetailProject}
        onBack={handleBackToCatalog}
        onUpdateProject={handleUpdateProjectInline}
        onDelete={handleDelete}
        onToggleStatus={handleToggleStatus}
        isDeleting={deletingId === activeDetailProject.id}
      />
    )
  }

  // --- Default View: Card-Only Catalog ---
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <ProjectHeader onOpenCreate={handleCreateNewProject} />

      {/* Filter and Search Bar */}
      <ProjectFilters
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        statusFilter={statusFilter}
        setStatusFilter={setStatusFilter}
      />

      {/* Loading State */}
      {loading && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <LiquidWaveSpinner
            size="md"
            words={['Loading projects catalog...', 'Syncing database...']}
          />
        </div>
      )}

      {/* Error State */}
      {error && (
        <div className="flex items-center justify-between p-4 bg-rose-50 dark:bg-rose-950/30 border border-rose-200 dark:border-rose-900/50 rounded-2xl text-rose-700 dark:text-rose-400 text-sm">
          <div className="flex items-center gap-2">
            <AlertCircle className="w-5 h-5 shrink-0" />
            <span>{error}</span>
          </div>
          <button
            type="button"
            onClick={() => refetch()}
            className="text-xs font-semibold underline cursor-pointer"
          >
            Retry
          </button>
        </div>
      )}

      {/* Empty State */}
      {!loading && filteredProjects.length === 0 && (
        <ProjectEmptyState
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          onOpenCreate={handleCreateNewProject}
        />
      )}

      {/* Card Grid with Outer Grey Container */}
      {!loading && filteredProjects.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredProjects.map((project) => (
            <ProjectCard
              key={project.id}
              project={project}
              deletingId={deletingId}
              onViewDetails={handleViewDetails}
              onEdit={handleViewDetails}
              onDelete={handleDelete}
              onToggleStatus={handleToggleStatus}
            />
          ))}
        </div>
      )}
    </div>
  )
}
