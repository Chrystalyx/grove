import React from 'react'
import {
  Users,
  Mail,
  Edit2,
  Trash2,
  UserCheck,
  UserX,
  KeyRound,
} from 'lucide-react'
import { ROLE_CONFIG } from '@/components/admin/users/userConstants'
import UserAvatar from '@/components/ui/userAvatar'

export default function UserTable({
  paginatedUsers = [],
  loading = false,
  onToggleStatus,
  onEditUser,
  onDeleteUser,
  onChangePassword,
  onResetFilters,
}) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full text-left border-collapse">
        <thead>
          <tr className="border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-800/40 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
            <th className="py-3 px-4 sm:px-6">Member</th>
            <th className="py-3 px-4">Role</th>
            <th className="py-3 px-4">Status</th>
            <th className="py-3 px-4 hidden lg:table-cell">Joined</th>
            <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60 text-xs sm:text-sm">
          {loading ? (
            Array.from({ length: 5 }).map((_, i) => (
              <tr key={`user-skeleton-${i}`} className="animate-pulse">
                <td className="py-3.5 px-4 sm:px-6">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                    <div className="space-y-1.5 min-w-0">
                      <div className="h-3.5 w-28 sm:w-36 bg-zinc-200 dark:bg-zinc-800 rounded" />
                      <div className="h-2.5 w-36 sm:w-48 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                    </div>
                  </div>
                </td>
                <td className="py-3.5 px-4">
                  <div className="h-6 w-28 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                </td>
                <td className="py-3.5 px-4">
                  <div className="h-5 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                </td>
                <td className="py-3.5 px-4 hidden lg:table-cell">
                  <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded" />
                </td>
                <td className="py-3.5 px-4 sm:px-6 text-right">
                  <div className="flex items-center justify-end gap-1">
                    <div className="w-7 h-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                    <div className="w-7 h-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                    <div className="w-7 h-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                    <div className="w-7 h-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                  </div>
                </td>
              </tr>
            ))
          ) : paginatedUsers.length > 0 ? (
            <>
              {paginatedUsers.map((user) => {
                const roleTheme = ROLE_CONFIG[user.role] || {
                  badge: 'bg-zinc-500/10 text-zinc-600 dark:text-zinc-400 border-zinc-500/20',
                  dot: 'bg-zinc-400',
                }

                return (
                  <tr
                    key={user.id}
                    className="hover:bg-zinc-50/80 dark:hover:bg-zinc-800/30 transition-colors group"
                  >
                    {/* Member Column (Avatar, Name, Email) */}
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <UserAvatar user={user} size="md" />
                        <div className="min-w-0">
                          <div className="font-semibold text-zinc-900 dark:text-zinc-100 truncate">
                            {user.name}
                          </div>
                          <div className="text-xs text-zinc-500 dark:text-zinc-400 truncate flex items-center gap-1.5">
                            <Mail className="w-3 h-3 text-zinc-400 shrink-0" />
                            <span>{user.email}</span>
                          </div>
                        </div>
                      </div>
                    </td>

                    {/* Role Column */}
                    <td className="py-3.5 px-4">
                      <span
                        className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs font-medium border ${roleTheme.badge}`}
                      >
                        <span className={`w-1.5 h-1.5 rounded-full ${roleTheme.dot}`} />
                        <span>{user.role}</span>
                      </span>
                    </td>

                    {/* Status Column */}
                    <td className="py-3.5 px-4">
                      {user.status === 'active' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-emerald-600 dark:text-emerald-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 animate-pulse" />
                          <span>Active</span>
                        </span>
                      )}
                      {user.status === 'inactive' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-zinc-400">
                          <span className="w-1.5 h-1.5 rounded-full bg-zinc-400" />
                          <span>Inactive</span>
                        </span>
                      )}
                      {user.status === 'suspended' && (
                        <span className="inline-flex items-center gap-1.5 text-xs font-medium text-rose-500">
                          <span className="w-1.5 h-1.5 rounded-full bg-rose-500" />
                          <span>Suspended</span>
                        </span>
                      )}
                    </td>

                    {/* Joined Date Column */}
                    <td className="py-3.5 px-4 hidden lg:table-cell text-zinc-400 text-xs">
                      {user.joinedDate}
                    </td>

                    {/* Action Column */}
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {/* Quick Toggle Status */}
                        <button
                          type="button"
                          onClick={() => onToggleStatus(user.id)}
                          title={
                            user.status === 'active'
                              ? 'Deactivate member'
                              : 'Activate member'
                          }
                          className={`p-1.5 rounded-lg transition-colors cursor-pointer ${
                            user.status === 'active'
                              ? 'text-zinc-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30'
                              : 'text-zinc-400 hover:text-emerald-600 hover:bg-emerald-50 dark:hover:bg-emerald-950/30'
                          }`}
                        >
                          {user.status === 'active' ? (
                            <UserX className="w-4 h-4" />
                          ) : (
                            <UserCheck className="w-4 h-4" />
                          )}
                        </button>

                        {/* Change Password Button */}
                        <button
                          type="button"
                          onClick={() => onChangePassword(user)}
                          title="Change user password"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-amber-600 hover:bg-amber-50 dark:hover:bg-amber-950/30 transition-colors cursor-pointer"
                        >
                          <KeyRound className="w-4 h-4" />
                        </button>

                        {/* Edit Button */}
                        <button
                          type="button"
                          onClick={() => onEditUser(user)}
                          title="Edit user details"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors cursor-pointer"
                        >
                          <Edit2 className="w-4 h-4" />
                        </button>

                        {/* Delete Button */}
                        <button
                          type="button"
                          onClick={() => onDeleteUser(user)}
                          title="Delete user"
                          className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                )
              })}

              {/* Pad remaining slots up to 5 with skeleton shimmer rows */}
              {paginatedUsers.length < 5 &&
                Array.from({ length: 5 - paginatedUsers.length }).map((_, i) => (
                  <tr key={`user-skeleton-pad-${i}`} className="animate-pulse">
                    <td className="py-3.5 px-4 sm:px-6">
                      <div className="flex items-center gap-3">
                        <div className="w-9 h-9 rounded-full bg-zinc-200 dark:bg-zinc-800 shrink-0" />
                        <div className="space-y-1.5 min-w-0">
                          <div className="h-3.5 w-28 sm:w-36 bg-zinc-200 dark:bg-zinc-800 rounded" />
                          <div className="h-2.5 w-36 sm:w-48 bg-zinc-100 dark:bg-zinc-800/70 rounded" />
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-6 w-24 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="h-5 w-16 rounded-full bg-zinc-200 dark:bg-zinc-800" />
                    </td>
                    <td className="py-3.5 px-4 hidden lg:table-cell">
                      <div className="h-3.5 w-20 bg-zinc-200 dark:bg-zinc-800 rounded" />
                    </td>
                    <td className="py-3.5 px-4 sm:px-6 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <div className="w-7 h-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                        <div className="w-7 h-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                        <div className="w-7 h-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                        <div className="w-7 h-7 rounded-lg bg-zinc-200 dark:bg-zinc-800" />
                      </div>
                    </td>
                  </tr>
                ))}
            </>
          ) : (
            <tr>
              <td colSpan={6} className="py-12 text-center">
                <div className="flex flex-col items-center justify-center space-y-3">
                  <div className="p-3 bg-zinc-100 dark:bg-zinc-800 rounded-full text-zinc-400">
                    <Users className="w-6 h-6" />
                  </div>
                  <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300">
                    No team members found
                  </p>
                  <p className="text-xs text-zinc-400 max-w-sm">
                    Try adjusting your search query or reset the filters to see
                    all users.
                  </p>
                  <button
                    type="button"
                    onClick={onResetFilters}
                    className="text-xs font-semibold text-blue-600 dark:text-blue-400 hover:underline cursor-pointer"
                  >
                    Clear all filters
                  </button>
                </div>
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}
