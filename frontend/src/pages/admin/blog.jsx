import React, { useState, useMemo, useEffect } from 'react'
import { AlertCircle } from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { blogService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'
import {
  BlogHeader,
  BlogFilters,
  BlogCard,
  BlogEmptyState,
  BlogAdminDetails,
  SAMPLE_INITIAL_SECTIONS,
} from '@/components/admin/blog'

function readBlogSlugFromPath() {
  const match = (window.location.pathname || '').match(/^\/admin\/blogs?\/([^/?#]+)/i)
  return match && match[1] ? decodeURIComponent(match[1]).trim() : null
}

function pushAdminBlogUrl(slug = null) {
  const target = slug ? `/admin/blog/${encodeURIComponent(slug)}` : '/admin/blog'
  if (window.location.pathname !== target) {
    window.history.pushState({ adminMenu: 'blog', blogSlug: slug }, '', target)
  }
}

export default function BlogAdminPage() {
  const toast = useToast()

  // Navigation views: 'catalog' | 'details'
  const [urlSlug, setUrlSlug] = useState(readBlogSlugFromPath)
  const [currentView, setCurrentView] = useState(() => (readBlogSlugFromPath() ? 'details' : 'catalog'))
  const [selectedBlogId, setSelectedBlogId] = useState(null)

  // Catalog search & filters
  const [searchQuery, setSearchQuery] = useState('')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'published' | 'draft'

  const [deletingId, setDeletingId] = useState(null)

  // Fetch live articles from API
  const { data: apiData, loading, error, refetch } = useApi(
    () => blogService.getAdminBlogs(),
    { deps: [] }
  )

  const blogs = useMemo(() => {
    return apiData?.data?.blogs || apiData?.blogs || []
  }, [apiData])

  // Filtered articles
  const filteredBlogs = useMemo(() => {
    return blogs.filter((blog) => {
      const matchSearch =
        !searchQuery.trim() ||
        blog.title?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.authorName?.toLowerCase().includes(searchQuery.toLowerCase()) ||
        blog.category?.toLowerCase().includes(searchQuery.toLowerCase())

      const matchStatus =
        statusFilter === 'all' || blog.status === statusFilter

      return matchSearch && matchStatus
    })
  }, [blogs, searchQuery, statusFilter])

  // Sync with browser back/forward navigation on /admin/blog/:slug
  useEffect(() => {
    const onPopState = () => {
      const nextSlug = readBlogSlugFromPath()
      setUrlSlug(nextSlug)
      if (!nextSlug) {
        setCurrentView('catalog')
        setSelectedBlogId(null)
      } else {
        setCurrentView('details')
      }
    }
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  // Active blog for detail view (resolved by selectedBlogId or URL slug)
  const activeDetailBlog = useMemo(() => {
    if (selectedBlogId) {
      const byId = blogs.find((b) => b.id === selectedBlogId)
      if (byId) return byId
    }
    if (urlSlug) {
      return blogs.find((b) => b.slug === urlSlug || b.id === urlSlug) || null
    }
    return null
  }, [blogs, selectedBlogId, urlSlug])

  // Create a brand new article and open in-place detail view immediately
  const handleCreateNewArticle = async () => {
    try {
      const payload = {
        title: `New Article Draft ${blogs.length + 1}`,
        category: 'Technology',
        summary: 'Add a concise summary or key thesis of your new article...',
        readTime: '5 min read',
        authorName: 'Grove Author',
        authorRole: 'Engineering Studio',
        sections: SAMPLE_INITIAL_SECTIONS,
        status: 'draft',
      }

      const res = await blogService.createBlog(payload)
      const created = res?.data || res
      await refetch()
      if (created?.id) {
        setSelectedBlogId(created.id)
        setUrlSlug(created.slug || created.id)
        setCurrentView('details')
        pushAdminBlogUrl(created.slug || created.id)
        toast.success(
          'Article Draft Created',
          'You can now edit titles, content blocks, and cover photos directly in-place!'
        )
      }
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to create article')
    }
  }

  // Open details for existing article
  const handleViewDetails = (blog) => {
    setSelectedBlogId(blog.id)
    setUrlSlug(blog.slug || blog.id)
    setCurrentView('details')
    pushAdminBlogUrl(blog.slug || blog.id)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const handleBackToCatalog = () => {
    setCurrentView('catalog')
    setSelectedBlogId(null)
    setUrlSlug(null)
    pushAdminBlogUrl(null)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  // Direct In-Place Partial Update
  const handleUpdateBlogInline = async (partialPayload) => {
    if (!activeDetailBlog) return
    try {
      await blogService.updateBlog(activeDetailBlog.id, partialPayload)
      toast.success('Saved', 'Article updated successfully.')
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
      await blogService.deleteBlog(id)
      toast.success('Article Deleted', `"${title}" has been removed.`)
      refetch()
      if (currentView === 'details') {
        setCurrentView('catalog')
        setSelectedBlogId(null)
        setUrlSlug(null)
        pushAdminBlogUrl(null)
      }
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to delete article')
    } finally {
      setDeletingId(null)
    }
  }

  const handleToggleStatus = async (blog) => {
    const nextStatus = blog.status === 'published' ? 'draft' : 'published'
    try {
      await blogService.updateBlog(blog.id, { status: nextStatus })
      toast.success(
        'Status Changed',
        `"${blog.title}" is now ${nextStatus === 'published' ? 'Live / Published' : 'Draft'}.`
      )
      refetch()
    } catch (err) {
      toast.error?.('Failed to toggle status')
    }
  }

  // --- Subpage: Real In-Place Blog Details & Editing ---
  if (currentView === 'details' && activeDetailBlog) {
    return (
      <BlogAdminDetails
        blog={activeDetailBlog}
        onBack={handleBackToCatalog}
        onUpdateBlog={handleUpdateBlogInline}
        onDelete={handleDelete}
        onToggleStatus={handleToggleStatus}
        isDeleting={deletingId === activeDetailBlog.id}
      />
    )
  }

  // --- Default View: Card-Only Catalog ---
  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Page Header */}
      <BlogHeader onOpenCreate={handleCreateNewArticle} />

      {/* Filter and Search Bar with CustomDropdown */}
      <BlogFilters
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
            words={['Loading articles catalog...', 'Syncing database...']}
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
      {!loading && filteredBlogs.length === 0 && (
        <BlogEmptyState
          searchQuery={searchQuery}
          statusFilter={statusFilter}
          onOpenCreate={handleCreateNewArticle}
        />
      )}

      {/* Card Grid with Outer Grey Container */}
      {!loading && filteredBlogs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.map((blog) => (
            <BlogCard
              key={blog.id}
              blog={blog}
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
