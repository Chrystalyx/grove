import React, { useState, useMemo } from 'react'
import {
  Newspaper,
  Plus,
  Search,
  LayoutGrid,
  List as ListIcon,
  Edit2,
  Trash2,
  ExternalLink,
  Eye,
  CheckCircle2,
  Clock,
  Sparkles,
  X,
  Loader2,
  AlertCircle,
  ArrowUpRight,
  Bold,
  Quote,
  Image as ImageIcon,
  Heading2,
  Heading3,
  AlignLeft,
  Calendar,
  MoveUp,
  MoveDown,
  User,
} from 'lucide-react'
import { useToast } from '@/context/toastContext'
import { blogService } from '@/services/index'
import useApi from '@/hooks/useApi'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'
import { RemoteImage } from '@/components/user/shared'
import BlogDetailsQuote from '@/components/user/blog/blogDetails/blogDetailsQuote'
import BlogDetailsContent from '@/components/user/blog/blogDetails/blogDetailsContent'

const BLOG_CATEGORIES = ['All Articles', 'Design', 'Technology', 'Marketing']

const SAMPLE_INITIAL_SECTIONS = [
  {
    type: 'heading2',
    text: 'I was tired of fighting my UI library',
  },
  {
    type: 'paragraph',
    text: 'Every team uses a popular component library, and each time I ended up with the same problems: overriding heavy CSS and wrestling with styling abstractions. With Grove, you have **full code ownership** and **pure dynamic data**.',
  },
  {
    type: 'quote',
    text: 'The best component library is the one you can inspect and modify without asking anyone for permission.',
    author: 'Jack Walsh',
  },
  {
    type: 'image',
    src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200',
    alt: 'Architecture Workspace',
    caption: 'Grove High-Throughput Engineering Studio Workspace',
  },
]

const EMPTY_BLOG_FORM = {
  title: '',
  slug: '',
  category: 'Technology',
  summary: '',
  readTime: '5 min read',
  authorName: 'Jack Walsh',
  authorRole: 'Product Designer',
  authorAvatar: 'https://cdn.shadcnblocks.com/shadcnblocks/image-set/modern/avatars/avatar1.webp',
  coverImage: '',
  sections: SAMPLE_INITIAL_SECTIONS,
  status: 'published',
}

export default function BlogAdminPage() {
  const toast = useToast()
  const [viewMode, setViewMode] = useState('card') // 'card' | 'list'
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('All Articles')
  const [statusFilter, setStatusFilter] = useState('all') // 'all' | 'published' | 'draft'

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingBlog, setEditingBlog] = useState(null)
  const [formData, setFormData] = useState(EMPTY_BLOG_FORM)
  const [modalTab, setModalTab] = useState('content') // 'content' | 'meta' | 'preview'
  const [isSubmitting, setIsSubmitting] = useState(false)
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

      const matchCategory =
        selectedCategory === 'All Articles' ||
        blog.category?.toLowerCase() === selectedCategory.toLowerCase()

      const matchStatus =
        statusFilter === 'all' || blog.status === statusFilter

      return matchSearch && matchCategory && matchStatus
    })
  }, [blogs, searchQuery, selectedCategory, statusFilter])

  const handleOpenCreate = () => {
    setEditingBlog(null)
    setFormData({
      ...EMPTY_BLOG_FORM,
      sections: [
        {
          type: 'heading2',
          text: 'Getting Started with Modern Digital Engineering',
        },
        {
          type: 'paragraph',
          text: 'Here is an introductory paragraph explaining your ideas. You can highlight **bold concepts** for emphasis.',
        },
        {
          type: 'quote',
          text: 'Simplicity and clarity are the primary prerequisites of software reliability.',
          author: 'Grove Studio',
        },
      ],
    })
    setModalTab('content')
    setIsModalOpen(true)
  }

  const handleOpenEdit = (blog) => {
    setEditingBlog(blog)
    setFormData({
      title: blog.title || '',
      slug: blog.slug || '',
      category: blog.category || 'Technology',
      summary: blog.summary || '',
      readTime: blog.readTime || '5 min read',
      authorName: blog.authorName || 'Grove Team',
      authorRole: blog.authorRole || 'Engineering Studio',
      authorAvatar: blog.authorAvatar || '',
      coverImage: blog.coverImage || '',
      sections: Array.isArray(blog.sections) && blog.sections.length > 0 ? blog.sections : SAMPLE_INITIAL_SECTIONS,
      status: blog.status || 'published',
    })
    setModalTab('content')
    setIsModalOpen(true)
  }

  // Section Block Handlers
  const handleAddSection = (type) => {
    let newBlock = {}
    if (type === 'heading2') {
      newBlock = { type: 'heading2', text: 'New Section Heading' }
    } else if (type === 'heading3') {
      newBlock = { type: 'heading3', text: 'Sub-heading Topic' }
    } else if (type === 'paragraph') {
      newBlock = { type: 'paragraph', text: 'Enter your paragraph text here. Highlight **bold words** with double asterisks.' }
    } else if (type === 'quote') {
      newBlock = { type: 'quote', text: 'Write an inspiring or key architectural quote here...', author: formData.authorName || 'Grove Author' }
    } else if (type === 'image') {
      newBlock = {
        type: 'image',
        src: 'https://images.unsplash.com/photo-1551288049-bebda4e38f71?w=1200',
        alt: 'Illustration',
        caption: 'Caption describing this image in detail',
      }
    }

    setFormData((prev) => ({
      ...prev,
      sections: [...prev.sections, newBlock],
    }))
  }

  const handleUpdateSection = (index, field, value) => {
    setFormData((prev) => {
      const updated = [...prev.sections]
      updated[index] = { ...updated[index], [field]: value }
      return { ...prev, sections: updated }
    })
  }

  const handleRemoveSection = (index) => {
    setFormData((prev) => ({
      ...prev,
      sections: prev.sections.filter((_, i) => i !== index),
    }))
  }

  const handleMoveSection = (index, direction) => {
    setFormData((prev) => {
      const targetIndex = index + direction
      if (targetIndex < 0 || targetIndex >= prev.sections.length) return prev
      const updated = [...prev.sections]
      const temp = updated[index]
      updated[index] = updated[targetIndex]
      updated[targetIndex] = temp
      return { ...prev, sections: updated }
    })
  }

  const handleInsertBold = (index) => {
    const currentText = formData.sections[index]?.text || ''
    const updatedText = currentText + ' **highlighted bold text**'
    handleUpdateSection(index, 'text', updatedText)
  }

  const handleSaveBlog = async (e) => {
    e.preventDefault()
    if (!formData.title.trim()) {
      toast.error?.('Please enter an article title')
      return
    }

    setIsSubmitting(true)
    try {
      const payload = {
        title: formData.title.trim(),
        slug: formData.slug.trim() || undefined,
        category: formData.category,
        summary: formData.summary.trim() || null,
        readTime: formData.readTime.trim() || undefined,
        authorName: formData.authorName.trim(),
        authorRole: formData.authorRole.trim() || null,
        authorAvatar: formData.authorAvatar.trim() || null,
        coverImage: formData.coverImage.trim() || null,
        sections: formData.sections,
        status: formData.status,
      }

      if (editingBlog) {
        await blogService.updateBlog(editingBlog.id, payload)
        toast.success('Article Updated', `"${payload.title}" has been updated.`)
      } else {
        await blogService.createBlog(payload)
        toast.success('Article Published', `"${payload.title}" has been published.`)
      }

      setIsModalOpen(false)
      refetch()
    } catch (err) {
      toast.error?.(err?.response?.data?.message || 'Failed to save article')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Are you sure you want to delete "${title}"?`)) return
    setDeletingId(id)
    try {
      await blogService.deleteBlog(id)
      toast.success('Article Deleted', `"${title}" has been deleted.`)
      refetch()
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

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-2 border-b border-zinc-200/80 dark:border-zinc-800">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-full text-xs font-semibold bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400">
              Journal & Notes
            </span>
            <span className="text-xs text-zinc-400 dark:text-zinc-500">
              {blogs.length} Total Articles
            </span>
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            Blog & Engineering Notes
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Create, format, and manage articles with bold styling, blockquotes, and visual image blocks.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          {/* View Toggle */}
          <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700">
            <button
              type="button"
              onClick={() => setViewMode('card')}
              title="Card View (Matches Public Layout)"
              className={`p-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'card'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <LayoutGrid className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setViewMode('list')}
              title="List View"
              className={`p-1.5 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                viewMode === 'list'
                  ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs font-semibold'
                  : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
              }`}
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

          <button
            type="button"
            onClick={handleOpenCreate}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>New Article</span>
          </button>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white dark:bg-zinc-900 p-3.5 rounded-2xl border border-zinc-200/80 dark:border-zinc-800 shadow-2xs">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search articles by title, author, or category..."
            className="w-full pl-9 pr-3.5 py-1.5 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden transition-all"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Category Filter */}
          <div className="flex items-center gap-1.5 overflow-x-auto">
            {BLOG_CATEGORIES.map((cat) => (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`px-3 py-1 rounded-lg text-xs font-medium transition-colors cursor-pointer ${
                  selectedCategory === cat
                    ? 'bg-zinc-900 text-white dark:bg-zinc-100 dark:text-zinc-900 font-semibold'
                    : 'bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-200 dark:hover:bg-zinc-700'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          <div className="h-4 w-px bg-zinc-200 dark:bg-zinc-700 hidden sm:block" />

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-2.5 py-1 text-xs bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-700 dark:text-zinc-300 outline-hidden cursor-pointer"
          >
            <option value="all">All Status</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
          </select>
        </div>
      </div>

      {/* Loading & Error States */}
      {loading && (
        <div className="flex flex-col items-center justify-center p-12 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl">
          <LiquidWaveSpinner size="md" words={["Loading blog articles...", "Syncing database..."]} />
        </div>
      )}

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

      {/* Content Rendering: Empty State */}
      {!loading && filteredBlogs.length === 0 && (
        <div className="text-center py-16 px-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl">
          <div className="w-12 h-12 rounded-2xl bg-zinc-100 dark:bg-zinc-800 grid place-items-center mx-auto mb-3 text-zinc-400">
            <Newspaper className="w-6 h-6" />
          </div>
          <h3 className="text-base font-semibold text-zinc-900 dark:text-zinc-100">
            No articles found
          </h3>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-1 max-w-sm mx-auto">
            {searchQuery || selectedCategory !== 'All Articles'
              ? 'No articles match your search filter criteria.'
              : 'No articles recorded yet in the database. Write and publish your first article.'}
          </p>
          <button
            type="button"
            onClick={handleOpenCreate}
            className="mt-4 inline-flex items-center gap-2 px-4 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 rounded-xl cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span>Write First Article</span>
          </button>
        </div>
      )}

      {/* Card View: Visually mirrors the public BlogCard component */}
      {!loading && viewMode === 'card' && filteredBlogs.length > 0 && (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.map((blog) => {
            const isDeleting = deletingId === blog.id
            const dateStr = blog.createdAt
              ? new Date(blog.createdAt).toLocaleDateString('en-US', {
                  month: 'short',
                  day: 'numeric',
                  year: 'numeric',
                })
              : 'Recent'

            return (
              <div
                key={blog.id}
                className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/90 dark:border-zinc-800 bg-white dark:bg-zinc-900 shadow-xs hover:shadow-md transition-all duration-200"
              >
                {/* Visual Cover Header */}
                <div>
                  <div className="relative aspect-16/10 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800">
                    {blog.coverImage ? (
                      <RemoteImage
                        src={blog.coverImage}
                        alt={blog.title}
                        className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
                      />
                    ) : (
                      <div className="size-full flex flex-col items-center justify-center text-zinc-400 gap-1 bg-linear-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900">
                        <ImageIcon className="w-8 h-8 opacity-40" />
                        <span className="text-xs">No Cover Image</span>
                      </div>
                    )}

                    {/* Category & Status Overlay */}
                    <div className="absolute top-3 left-3">
                      <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 dark:bg-zinc-900/95 text-zinc-800 dark:text-zinc-200 backdrop-blur-xs shadow-xs">
                        {blog.category}
                      </span>
                    </div>

                    <div className="absolute top-3 right-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(blog)}
                        title="Click to toggle publish status"
                        className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs transition-colors cursor-pointer shadow-xs ${
                          blog.status === 'published'
                            ? 'bg-blue-600/90 text-white hover:bg-blue-700'
                            : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-900'
                        }`}
                      >
                        {blog.status}
                      </button>
                    </div>
                  </div>

                  {/* Body Content */}
                  <div className="p-5 space-y-3">
                    <div className="flex items-start justify-between gap-2">
                      <h3 className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors line-clamp-2">
                        {blog.title}
                      </h3>
                      {blog.title && (
                        <a
                          href={`#blog - ${blog.title}`}
                          target="_blank"
                          rel="noreferrer"
                          title="Preview live placement on website"
                          className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 shrink-0"
                        >
                          <ArrowUpRight className="w-4 h-4" />
                        </a>
                      )}
                    </div>

                    {/* Author & Read Time Meta */}
                    <div className="flex items-center gap-2.5 text-xs text-zinc-500 dark:text-zinc-400">
                      <div className="size-6 rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-700 shrink-0">
                        {blog.authorAvatar ? (
                          <img src={blog.authorAvatar} alt="" className="size-full object-cover" />
                        ) : (
                          <div className="size-full grid place-items-center text-[10px] font-bold text-zinc-600">
                            {blog.authorName?.slice(0, 2).toUpperCase() || 'GS'}
                          </div>
                        )}
                      </div>
                      <span className="font-medium text-zinc-800 dark:text-zinc-200 truncate">
                        {blog.authorName}
                      </span>
                      <span>•</span>
                      <span className="shrink-0">{blog.readTime || '5 min'}</span>
                    </div>

                    {blog.summary && (
                      <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                        {blog.summary}
                      </p>
                    )}
                  </div>
                </div>

                {/* Card Action Footer */}
                <div className="px-5 py-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between text-xs">
                  <span className="text-[11px] text-zinc-400 flex items-center gap-1">
                    <Calendar className="w-3 h-3" />
                    <span>{dateStr}</span>
                  </span>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => handleOpenEdit(blog)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 font-medium transition-colors cursor-pointer"
                    >
                      <Edit2 className="w-3.5 h-3.5" />
                      <span>Edit</span>
                    </button>

                    <button
                      type="button"
                      disabled={isDeleting}
                      onClick={() => handleDelete(blog.id, blog.title)}
                      className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/40 font-medium transition-colors cursor-pointer disabled:opacity-50"
                    >
                      {isDeleting ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Trash2 className="w-3.5 h-3.5" />
                      )}
                      <span>Delete</span>
                    </button>
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      )}

      {/* List View: Clean Data Table */}
      {!loading && viewMode === 'list' && filteredBlogs.length > 0 && (
        <div className="overflow-hidden bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 rounded-2xl shadow-xs">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-zinc-50/80 dark:bg-zinc-800/50 border-b border-zinc-200/80 dark:border-zinc-800 text-zinc-500 dark:text-zinc-400 uppercase tracking-wider font-semibold">
                <tr>
                  <th className="px-4 py-3.5">Article</th>
                  <th className="px-4 py-3.5">Category</th>
                  <th className="px-4 py-3.5">Author</th>
                  <th className="px-4 py-3.5">Read Time</th>
                  <th className="px-4 py-3.5">Status</th>
                  <th className="px-4 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-zinc-100 dark:divide-zinc-800 text-zinc-800 dark:text-zinc-200">
                {filteredBlogs.map((b) => (
                  <tr key={b.id} className="hover:bg-zinc-50/50 dark:hover:bg-zinc-800/40 transition-colors">
                    <td className="px-4 py-3 font-semibold text-zinc-900 dark:text-zinc-100">
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-7 rounded-lg overflow-hidden bg-zinc-100 dark:bg-zinc-800 shrink-0">
                          {b.coverImage ? (
                            <img src={b.coverImage} alt="" className="size-full object-cover" />
                          ) : (
                            <div className="size-full grid place-items-center text-zinc-400">
                              <ImageIcon className="w-3.5 h-3.5" />
                            </div>
                          )}
                        </div>
                        <div className="min-w-0 max-w-md">
                          <p className="truncate font-semibold">{b.title}</p>
                          <p className="text-[11px] text-zinc-400 truncate">{b.summary || `#${b.slug}`}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                      {b.category}
                    </td>
                    <td className="px-4 py-3 text-zinc-600 dark:text-zinc-300">
                      <div>{b.authorName}</div>
                      <div className="text-[10px] text-zinc-400">{b.authorRole}</div>
                    </td>
                    <td className="px-4 py-3 font-mono text-zinc-500">
                      {b.readTime}
                    </td>
                    <td className="px-4 py-3">
                      <button
                        type="button"
                        onClick={() => handleToggleStatus(b)}
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase cursor-pointer ${
                          b.status === 'published'
                            ? 'bg-blue-50 text-blue-700 dark:bg-blue-950/60 dark:text-blue-400'
                            : 'bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400'
                        }`}
                      >
                        {b.status}
                      </button>
                    </td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1.5">
                        <button
                          type="button"
                          onClick={() => handleOpenEdit(b)}
                          className="p-1 rounded-lg text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-100 hover:bg-zinc-100 dark:hover:bg-zinc-800 cursor-pointer"
                          title="Edit Article"
                        >
                          <Edit2 className="w-3.5 h-3.5" />
                        </button>
                        <button
                          type="button"
                          onClick={() => handleDelete(b.id, b.title)}
                          className="p-1 rounded-lg text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer"
                          title="Delete Article"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Rich Blog Content Editor Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl w-full max-w-4xl max-h-[92vh] flex flex-col shadow-2xl overflow-hidden my-auto animate-in fade-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between px-6 py-4 border-b border-zinc-200 dark:border-zinc-800 gap-3">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-blue-50 dark:bg-blue-950/60 text-blue-600 grid place-items-center">
                  <Newspaper className="w-5 h-5" />
                </div>
                <div>
                  <h2 className="text-lg font-bold text-zinc-900 dark:text-zinc-100">
                    {editingBlog ? 'Edit Article' : 'Write New Article'}
                  </h2>
                  <p className="text-xs text-zinc-500 dark:text-zinc-400">
                    Manage content blocks, quotes, bold styling, and imagery.
                  </p>
                </div>
              </div>

              {/* Navigation Tabs */}
              <div className="flex items-center gap-2">
                <div className="flex items-center p-1 bg-zinc-100 dark:bg-zinc-800 rounded-xl border border-zinc-200 dark:border-zinc-700">
                  <button
                    type="button"
                    onClick={() => setModalTab('content')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      modalTab === 'content'
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    Body Content
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab('meta')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer ${
                      modalTab === 'meta'
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    Post Details
                  </button>
                  <button
                    type="button"
                    onClick={() => setModalTab('preview')}
                    className={`px-3 py-1 rounded-lg text-xs font-semibold transition-colors cursor-pointer flex items-center gap-1.5 ${
                      modalTab === 'preview'
                        ? 'bg-white dark:bg-zinc-900 text-zinc-900 dark:text-zinc-100 shadow-2xs'
                        : 'text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200'
                    }`}
                  >
                    <Eye className="w-3.5 h-3.5" />
                    <span>Live Placement Preview</span>
                  </button>
                </div>

                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="p-1.5 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>
            </div>

            {/* Modal Body */}
            <div className="flex-1 overflow-y-auto p-6">
              {/* Tab 1: Structured Content Builder */}
              {modalTab === 'content' && (
                <div className="space-y-6">
                  {/* Article Title Header Input */}
                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                      Article Main Title *
                    </label>
                    <input
                      type="text"
                      required
                      value={formData.title}
                      onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                      placeholder="e.g. Building the Perfect Dynamic Workspace with Grove"
                      className="w-full px-3.5 py-2.5 text-base font-bold bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                    />
                  </div>

                  {/* Formatting Toolbar */}
                  <div className="p-3 bg-zinc-50 dark:bg-zinc-800/60 rounded-2xl border border-zinc-200/80 dark:border-zinc-700 flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs font-semibold text-zinc-500 dark:text-zinc-400 mr-1">
                        Add Block:
                      </span>
                      <button
                        type="button"
                        onClick={() => handleAddSection('paragraph')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-blue-500 hover:text-blue-600 transition-colors cursor-pointer shadow-2xs"
                      >
                        <AlignLeft className="w-3.5 h-3.5" />
                        <span>Paragraph</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddSection('quote')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-emerald-500 hover:text-emerald-600 transition-colors cursor-pointer shadow-2xs"
                      >
                        <Quote className="w-3.5 h-3.5 text-emerald-500" />
                        <span>Quote Block</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddSection('image')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-purple-500 hover:text-purple-600 transition-colors cursor-pointer shadow-2xs"
                      >
                        <ImageIcon className="w-3.5 h-3.5 text-purple-500" />
                        <span>Image Block</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddSection('heading2')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-blue-500 transition-colors cursor-pointer shadow-2xs"
                      >
                        <Heading2 className="w-3.5 h-3.5" />
                        <span>H2</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => handleAddSection('heading3')}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-semibold bg-white dark:bg-zinc-900 text-zinc-800 dark:text-zinc-200 border border-zinc-200 dark:border-zinc-700 hover:border-blue-500 transition-colors cursor-pointer shadow-2xs"
                      >
                        <Heading3 className="w-3.5 h-3.5" />
                        <span>H3</span>
                      </button>
                    </div>

                    <div className="text-[11px] text-zinc-400">
                      Format bold text with <code className="bg-zinc-200 dark:bg-zinc-700 px-1 py-0.5 rounded text-zinc-700 dark:text-zinc-300">**bold text**</code>
                    </div>
                  </div>

                  {/* Section Blocks List */}
                  <div className="space-y-4">
                    {formData.sections.map((section, idx) => (
                      <div
                        key={idx}
                        className="p-4 rounded-2xl bg-zinc-50 dark:bg-zinc-800/40 border border-zinc-200/80 dark:border-zinc-700/80 space-y-3 transition-all"
                      >
                        {/* Section Header Controls */}
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span className="px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-zinc-200 dark:bg-zinc-700 text-zinc-700 dark:text-zinc-300">
                              #{idx + 1} {section.type}
                            </span>
                            {section.type === 'paragraph' && (
                              <button
                                type="button"
                                onClick={() => handleInsertBold(idx)}
                                title="Insert bold sample text"
                                className="inline-flex items-center gap-1 px-2 py-0.5 rounded text-[11px] font-bold bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 text-zinc-800 dark:text-zinc-200 hover:border-blue-500 cursor-pointer shadow-2xs"
                              >
                                <Bold className="w-3 h-3" />
                                <span>+ Bold</span>
                              </button>
                            )}
                          </div>

                          <div className="flex items-center gap-1">
                            <button
                              type="button"
                              disabled={idx === 0}
                              onClick={() => handleMoveSection(idx, -1)}
                              className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 disabled:opacity-20 cursor-pointer"
                              title="Move Up"
                            >
                              <MoveUp className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              disabled={idx === formData.sections.length - 1}
                              onClick={() => handleMoveSection(idx, 1)}
                              className="p-1 rounded text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 disabled:opacity-20 cursor-pointer"
                              title="Move Down"
                            >
                              <MoveDown className="w-3.5 h-3.5" />
                            </button>
                            <button
                              type="button"
                              onClick={() => handleRemoveSection(idx)}
                              className="p-1 rounded text-rose-500 hover:bg-rose-50 dark:hover:bg-rose-950/40 cursor-pointer ml-1"
                              title="Delete Block"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>

                        {/* Section Content Fields */}
                        {section.type === 'heading2' || section.type === 'heading3' ? (
                          <input
                            type="text"
                            value={section.text || ''}
                            onChange={(e) => handleUpdateSection(idx, 'text', e.target.value)}
                            placeholder="Heading text..."
                            className="w-full px-3.5 py-2 text-sm font-semibold bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                          />
                        ) : section.type === 'paragraph' ? (
                          <div className="space-y-1.5">
                            <textarea
                              rows={3}
                              value={section.text || ''}
                              onChange={(e) => handleUpdateSection(idx, 'text', e.target.value)}
                              placeholder="Write your paragraph here. Use **double asterisks** for bold words..."
                              className="w-full px-3.5 py-2.5 text-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden resize-y leading-relaxed"
                            />
                          </div>
                        ) : section.type === 'quote' ? (
                          <div className="space-y-2.5 bg-emerald-50/50 dark:bg-emerald-950/20 p-3.5 rounded-xl border border-emerald-200/60 dark:border-emerald-900/50">
                            <textarea
                              rows={2}
                              value={section.text || ''}
                              onChange={(e) => handleUpdateSection(idx, 'text', e.target.value)}
                              placeholder="Enter memorable quote text..."
                              className="w-full px-3.5 py-2 text-sm italic bg-white dark:bg-zinc-900 border border-emerald-200 dark:border-emerald-800 rounded-xl focus:border-emerald-500 text-zinc-900 dark:text-zinc-100 outline-hidden resize-y"
                            />
                            <div className="flex items-center gap-2">
                              <span className="text-xs text-zinc-500 dark:text-zinc-400 font-semibold uppercase">
                                Quote Author:
                              </span>
                              <input
                                type="text"
                                value={section.author || ''}
                                onChange={(e) => handleUpdateSection(idx, 'author', e.target.value)}
                                placeholder="e.g. Jack Walsh, Product Designer"
                                className="flex-1 px-3 py-1 text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 outline-hidden"
                              />
                            </div>
                          </div>
                        ) : section.type === 'image' ? (
                          <div className="space-y-2.5 bg-purple-50/50 dark:bg-purple-950/20 p-3.5 rounded-xl border border-purple-200/60 dark:border-purple-900/50">
                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                              <div className="space-y-1">
                                <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 uppercase">
                                  Image URL
                                </label>
                                <input
                                  type="url"
                                  value={section.src || ''}
                                  onChange={(e) => handleUpdateSection(idx, 'src', e.target.value)}
                                  placeholder="https://images.unsplash.com/..."
                                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 outline-hidden"
                                />
                              </div>
                              <div className="space-y-1">
                                <label className="text-[11px] font-semibold text-zinc-600 dark:text-zinc-400 uppercase">
                                  Image Caption
                                </label>
                                <input
                                  type="text"
                                  value={section.caption || ''}
                                  onChange={(e) => handleUpdateSection(idx, 'caption', e.target.value)}
                                  placeholder="e.g. Architectural diagram of Grove distributed network"
                                  className="w-full px-3 py-1.5 text-xs bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 rounded-lg text-zinc-900 dark:text-zinc-100 outline-hidden"
                                />
                              </div>
                            </div>
                            {section.src && (
                              <div className="relative aspect-16/9 max-w-sm rounded-lg overflow-hidden border border-zinc-200 dark:border-zinc-700 bg-zinc-100">
                                <img src={section.src} alt="" className="size-full object-cover" />
                              </div>
                            )}
                          </div>
                        ) : null}
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Tab 2: Article Metadata (Cover, Category, Author) */}
              {modalTab === 'meta' && (
                <div className="space-y-5">
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                        Category *
                      </label>
                      <select
                        value={formData.category}
                        onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden cursor-pointer"
                      >
                        <option value="Technology">Technology</option>
                        <option value="Design">Design</option>
                        <option value="Marketing">Marketing</option>
                      </select>
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                        Custom URL Slug (Optional)
                      </label>
                      <input
                        type="text"
                        value={formData.slug}
                        onChange={(e) => setFormData({ ...formData, slug: e.target.value })}
                        placeholder="e.g. building-the-perfect-blog"
                        className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden font-mono"
                      />
                    </div>
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                      Article Summary / Excerpt
                    </label>
                    <textarea
                      rows={2}
                      value={formData.summary}
                      onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                      placeholder="Brief excerpt displayed on blog catalog cards..."
                      className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden resize-y"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                      Cover Image URL
                    </label>
                    <input
                      type="url"
                      value={formData.coverImage}
                      onChange={(e) => setFormData({ ...formData, coverImage: e.target.value })}
                      placeholder="https://images.unsplash.com/..."
                      className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                    />
                  </div>

                  {/* Author Credentials */}
                  <div className="pt-2 border-t border-zinc-100 dark:border-zinc-800 space-y-4">
                    <h4 className="text-xs font-bold text-zinc-900 dark:text-zinc-100 uppercase tracking-wider">
                      Author Attribution
                    </h4>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                          Author Name
                        </label>
                        <input
                          type="text"
                          value={formData.authorName}
                          onChange={(e) => setFormData({ ...formData, authorName: e.target.value })}
                          placeholder="e.g. Jack Walsh"
                          className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                          Author Role
                        </label>
                        <input
                          type="text"
                          value={formData.authorRole}
                          onChange={(e) => setFormData({ ...formData, authorRole: e.target.value })}
                          placeholder="e.g. Product Designer"
                          className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                        />
                      </div>
                      <div className="space-y-1.5">
                        <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300">
                          Avatar URL
                        </label>
                        <input
                          type="url"
                          value={formData.authorAvatar}
                          onChange={(e) => setFormData({ ...formData, authorAvatar: e.target.value })}
                          placeholder="https://..."
                          className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                        />
                      </div>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-1">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                        Estimated Read Time
                      </label>
                      <input
                        type="text"
                        value={formData.readTime}
                        onChange={(e) => setFormData({ ...formData, readTime: e.target.value })}
                        placeholder="e.g. 6 min read"
                        className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-zinc-700 dark:text-zinc-300 uppercase tracking-wider">
                        Publish Status
                      </label>
                      <select
                        value={formData.status}
                        onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                        className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl text-zinc-900 dark:text-zinc-100 outline-hidden cursor-pointer"
                      >
                        <option value="published">Published (Live to Visitors)</option>
                        <option value="draft">Draft (Hidden)</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {/* Tab 3: Live Placement Preview (Mirrors BlogDetails Content) */}
              {modalTab === 'preview' && (
                <div className="space-y-8">
                  <div className="p-4 rounded-xl bg-blue-50 dark:bg-blue-950/40 border border-blue-200 dark:border-blue-900/60 text-blue-800 dark:text-blue-300 text-xs">
                    💡 This preview renders the article body using the exact same components and typography seen by public website visitors.
                  </div>

                  {/* Public Article Header Preview */}
                  <div className="space-y-4 max-w-3xl mx-auto pb-6 border-b border-zinc-200 dark:border-zinc-800">
                    <span className="px-3 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 dark:bg-emerald-950/60 dark:text-emerald-300">
                      {formData.category}
                    </span>
                    <h1 className="text-3xl font-extrabold text-zinc-900 dark:text-zinc-100 tracking-tight sm:text-4xl">
                      {formData.title || 'Untitled Article Title'}
                    </h1>

                    <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400 pt-2">
                      <div className="size-8 rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-700">
                        {formData.authorAvatar ? (
                          <img src={formData.authorAvatar} alt="" className="size-full object-cover" />
                        ) : (
                          <div className="size-full grid place-items-center font-bold">
                            {formData.authorName?.slice(0, 2).toUpperCase() || 'GS'}
                          </div>
                        )}
                      </div>
                      <div>
                        <p className="font-semibold text-zinc-900 dark:text-zinc-100">{formData.authorName}</p>
                        <p className="text-[11px] text-zinc-400">{formData.authorRole} • {formData.readTime}</p>
                      </div>
                    </div>
                  </div>

                  {/* Public Body Content Preview */}
                  <div className="max-w-3xl mx-auto">
                    <BlogDetailsContent sections={formData.sections} />
                  </div>
                </div>
              )}
            </div>

            {/* Modal Footer */}
            <div className="flex items-center justify-between px-6 py-4 border-t border-zinc-200 dark:border-zinc-800 bg-zinc-50 dark:bg-zinc-900/50">
              <span className="text-xs text-zinc-400">
                {formData.status === 'published' ? '🟢 Will be published live' : '⚪ Will be saved as draft'}
              </span>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-zinc-700 dark:text-zinc-300 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>

                <button
                  type="button"
                  onClick={handleSaveBlog}
                  disabled={isSubmitting}
                  className="inline-flex items-center gap-2 px-5 py-2 text-xs font-semibold text-white bg-blue-600 hover:bg-blue-500 disabled:opacity-50 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {isSubmitting ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  )}
                  <span>{editingBlog ? 'Save Changes' : 'Publish Article'}</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

