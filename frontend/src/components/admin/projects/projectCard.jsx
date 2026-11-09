import React from 'react'
import {
  Edit2,
  Trash2,
  ArrowUpRight,
  Loader2,
  Image as ImageIcon,
  Eye,
} from 'lucide-react'
import { RemoteImage } from '@/components/user/shared'

export default function ProjectCard({
  project,
  deletingId,
  onViewDetails,
  onEdit,
  onDelete,
  onToggleStatus,
}) {
  const isDeleting = deletingId === project.id
  const tags = Array.isArray(project.tags) ? project.tags : []

  return (
    /* Outer Grey Container Box */
    <div className="rounded-3xl p-3 sm:p-3.5 bg-zinc-100/90 dark:bg-zinc-800/40 border border-zinc-200/90 dark:border-zinc-800/80 shadow-2xs hover:border-zinc-300 dark:hover:border-zinc-700/80 transition-all duration-200">
      {/* Inner Card */}
      <div className="group relative flex flex-col justify-between overflow-hidden rounded-2xl border border-zinc-200/80 dark:border-zinc-800/90 bg-white dark:bg-zinc-900 shadow-xs hover:shadow-md transition-all duration-200 h-full">
        {/* Visual Cover Header */}
        <div>
          <div
            onClick={() => onViewDetails(project)}
            className="relative aspect-16/10 w-full overflow-hidden bg-zinc-100 dark:bg-zinc-800 cursor-pointer"
          >
            {project.coverImage ? (
              <RemoteImage
                src={project.coverImage}
                alt={project.title}
                className="size-full object-cover transition-transform duration-500 group-hover:scale-105"
              />
            ) : (
              <div className="size-full flex flex-col items-center justify-center text-zinc-400 gap-1 bg-linear-to-br from-zinc-100 to-zinc-200 dark:from-zinc-800 dark:to-zinc-900">
                <ImageIcon className="w-8 h-8 opacity-40" />
                <span className="text-xs">No Cover Image</span>
              </div>
            )}

            {/* Hover Overlay Button to View Details */}
            <div className="absolute inset-0 bg-zinc-950/20 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center pointer-events-none">
              <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold bg-white/95 text-zinc-900 shadow-md">
                <Eye className="w-3.5 h-3.5" />
                <span>View Details & Edit</span>
              </span>
            </div>

            {/* Category Overlay */}
            <div className="absolute top-3 left-3 flex items-center gap-2 pointer-events-auto">
              <span className="px-2.5 py-1 rounded-full text-[11px] font-semibold bg-white/95 dark:bg-zinc-900/95 text-zinc-800 dark:text-zinc-200 backdrop-blur-xs shadow-xs">
                {project.category}
              </span>
            </div>

            {/* Status Overlay */}
            <div className="absolute top-3 right-3 pointer-events-auto">
              <button
                type="button"
                onClick={(e) => {
                  e.stopPropagation()
                  onToggleStatus(project)
                }}
                title="Click to toggle status"
                className={`px-2.5 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider backdrop-blur-xs transition-colors cursor-pointer shadow-xs ${
                  project.status === 'published'
                    ? 'bg-emerald-500/90 text-white hover:bg-emerald-600'
                    : 'bg-zinc-800/80 text-zinc-300 hover:bg-zinc-900'
                }`}
              >
                {project.status}
              </button>
            </div>
          </div>

          {/* Body Content */}
          <div className="p-5 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <h3
                onClick={() => onViewDetails(project)}
                className="text-base font-bold text-zinc-900 dark:text-zinc-100 group-hover:text-emerald-600 dark:group-hover:text-emerald-400 transition-colors line-clamp-1 cursor-pointer"
              >
                {project.title}
              </h3>
              {project.slug && (
                <a
                  href={`#project/${project.slug}`}
                  target="_blank"
                  rel="noreferrer"
                  title="Preview public placement in user website"
                  className="text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 shrink-0"
                >
                  <ArrowUpRight className="w-4 h-4" />
                </a>
              )}
            </div>

            {project.client && (
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium">
                Client: <span className="text-zinc-800 dark:text-zinc-200">{project.client}</span>
                {project.duration && ` • ${project.duration}`}
              </p>
            )}

            {project.description && (
              <p className="text-xs text-zinc-600 dark:text-zinc-400 line-clamp-2 leading-relaxed">
                {project.description}
              </p>
            )}

            {/* Tech Tags */}
            {tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 pt-1">
                {tags.slice(0, 4).map((tag, i) => (
                  <span
                    key={i}
                    className="px-2 py-0.5 rounded-md text-[10px] font-medium bg-zinc-100 dark:bg-zinc-800 text-zinc-700 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700/60"
                  >
                    {tag}
                  </span>
                ))}
                {tags.length > 4 && (
                  <span className="px-1.5 py-0.5 text-[10px] text-zinc-400 font-medium">
                    +{tags.length - 4}
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Card Action Footer */}
        <div className="px-5 py-3 border-t border-zinc-100 dark:border-zinc-800 bg-zinc-50/50 dark:bg-zinc-900/50 flex items-center justify-between text-xs">
          <span className="text-[11px] text-zinc-400 font-mono">
            Order: #{project.orderIndex || 0}
          </span>

          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={() => onEdit(project)}
              className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-zinc-700 dark:text-zinc-300 hover:bg-zinc-200/70 dark:hover:bg-zinc-800 font-medium transition-colors cursor-pointer"
            >
              <Edit2 className="w-3.5 h-3.5" />
              <span>Edit</span>
            </button>

            <button
              type="button"
              disabled={isDeleting}
              onClick={() => onDelete(project.id, project.title)}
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
    </div>
  )
}
