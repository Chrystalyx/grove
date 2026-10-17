import React, { useState, useMemo } from 'react'
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Edit2,
  Trash2,
  AlertTriangle,
  Mail,
  Shield,
  ChevronLeft,
  ChevronRight,
  X,
  Sparkles,
  UserCheck,
  UserX,
} from 'lucide-react'
import CustomDropdown from '@/components/ui/customDropdown'

// Initial mock users data matching Grove ecosystem
export const initialUsers = [
  {
    id: 'usr-1',
    name: 'Alex Rivera',
    email: 'alex.rivera@grove.dev',
    avatar: 'https://images.unsplash.com/photo-1534528741775-53994a69daeb?w=100&auto=format&fit=crop&q=80',
    role: 'Super Admin',
    department: 'Core Infrastructure',
    status: 'active',
    joinedDate: 'Jan 15, 2026',
    lastActive: 'Just now',
  },
  {
    id: 'usr-2',
    name: 'Sarah Connor',
    email: 'sarah.connor@grove.dev',
    avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=100&auto=format&fit=crop&q=80',
    role: 'Lead Developer',
    department: 'Frontend Engineering',
    status: 'active',
    joinedDate: 'Feb 01, 2026',
    lastActive: '15m ago',
  },
  {
    id: 'usr-3',
    name: 'Budi Santoso',
    email: 'budi.santoso@grove.dev',
    avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&auto=format&fit=crop&q=80',
    role: 'DevOps Engineer',
    department: 'Cloud & Telemetry',
    status: 'active',
    joinedDate: 'Feb 12, 2026',
    lastActive: '2m ago',
  },
  {
    id: 'usr-4',
    name: 'Elena Rostova',
    email: 'elena.rostova@grove.dev',
    avatar: 'https://images.unsplash.com/photo-1517841905240-472988babdf9?w=100&auto=format&fit=crop&q=80',
    role: 'UI/UX Designer',
    department: 'Design System',
    status: 'active',
    joinedDate: 'Mar 05, 2026',
    lastActive: '3h ago',
  },
  {
    id: 'usr-5',
    name: 'Michael Chen',
    email: 'michael.chen@grove.dev',
    avatar: 'https://images.unsplash.com/photo-1500648767791-00dcc994a43e?w=100&auto=format&fit=crop&q=80',
    role: 'Product Manager',
    department: 'Product Roadmap',
    status: 'inactive',
    joinedDate: 'Mar 18, 2026',
    lastActive: '2 days ago',
  },
  {
    id: 'usr-6',
    name: 'Rizky Pratama',
    email: 'rizky.pratama@grove.dev',
    avatar: 'https://images.unsplash.com/photo-1522075469751-3a6694fb2f61?w=100&auto=format&fit=crop&q=80',
    role: 'QA Specialist',
    department: 'Quality & Testing',
    status: 'active',
    joinedDate: 'Apr 02, 2026',
    lastActive: '1h ago',
  },
  {
    id: 'usr-7',
    name: 'Alya Putri',
    email: 'alya.putri@grove.dev',
    avatar: 'https://images.unsplash.com/photo-1544005313-94ddf0286df2?w=100&auto=format&fit=crop&q=80',
    role: 'Frontend Developer',
    department: 'Frontend Engineering',
    status: 'suspended',
    joinedDate: 'Apr 20, 2026',
    lastActive: '1 week ago',
  },
  {
    id: 'usr-8',
    name: 'David Kim',
    email: 'david.kim@grove.dev',
    avatar: 'https://images.unsplash.com/photo-1506794778202-cad84cf45f1d?w=100&auto=format&fit=crop&q=80',
    role: 'Security Engineer',
    department: 'Cybersecurity & Compliance',
    status: 'active',
    joinedDate: 'May 01, 2026',
    lastActive: '45m ago',
  },
]

const ROLE_CONFIG = {
  'Super Admin': {
    badge: 'bg-indigo-500/10 text-indigo-600 dark:text-indigo-400 border-indigo-500/20',
    dot: 'bg-indigo-500',
  },
  'Lead Developer': {
    badge: 'bg-emerald-500/10 text-emerald-600 dark:text-emerald-400 border-emerald-500/20',
    dot: 'bg-emerald-500',
  },
  'DevOps Engineer': {
    badge: 'bg-purple-500/10 text-purple-600 dark:text-purple-400 border-purple-500/20',
    dot: 'bg-purple-500',
  },
  'UI/UX Designer': {
    badge: 'bg-pink-500/10 text-pink-600 dark:text-pink-400 border-pink-500/20',
    dot: 'bg-pink-500',
  },
  'Product Manager': {
    badge: 'bg-amber-500/10 text-amber-600 dark:text-amber-400 border-amber-500/20',
    dot: 'bg-amber-500',
  },
  'QA Specialist': {
    badge: 'bg-teal-500/10 text-teal-600 dark:text-teal-400 border-teal-500/20',
    dot: 'bg-teal-500',
  },
  'Frontend Developer': {
    badge: 'bg-cyan-500/10 text-cyan-600 dark:text-cyan-400 border-cyan-500/20',
    dot: 'bg-cyan-500',
  },
  'Security Engineer': {
    badge: 'bg-rose-500/10 text-rose-600 dark:text-rose-400 border-rose-500/20',
    dot: 'bg-rose-500',
  },
}

export default function UsersPage() {
  const [users, setUsers] = useState(initialUsers)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRole, setSelectedRole] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 5

  // Modal CRUD State
  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingUser, setDeletingUser] = useState(null)

  // Form Fields State
  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formRole, setFormRole] = useState('Frontend Developer')
  const [formDepartment, setFormDepartment] = useState('Frontend Engineering')
  const [formStatus, setFormStatus] = useState('active')

  // Filtering users
  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.department.toLowerCase().includes(searchQuery.toLowerCase())

      const matchesRole =
        selectedRole === 'all' || user.role === selectedRole

      const matchesStatus =
        selectedStatus === 'all' || user.status === selectedStatus

      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, searchQuery, selectedRole, selectedStatus])

  // Pagination calculations
  const totalPages = Math.ceil(filteredUsers.length / pageSize) || 1
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredUsers.slice(start, start + pageSize)
  }, [filteredUsers, currentPage, pageSize])

  // KPI Counts
  const totalUsersCount = users.length
  const activeCount = users.filter((u) => u.status === 'active').length
  const inactiveCount = users.filter((u) => u.status === 'inactive').length
  const suspendedCount = users.filter((u) => u.status === 'suspended').length

  // Handlers
  const handleOpenAddModal = () => {
    setEditingUser(null)
    setFormName('')
    setFormEmail('')
    setFormRole('Frontend Developer')
    setFormDepartment('Frontend Engineering')
    setFormStatus('active')
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (user) => {
    setEditingUser(user)
    setFormName(user.name)
    setFormEmail(user.email)
    setFormRole(user.role)
    setFormDepartment(user.department)
    setFormStatus(user.status)
    setIsModalOpen(true)
  }

  const handleSaveUser = (e) => {
    e.preventDefault()
    if (!formName.trim() || !formEmail.trim()) return

    if (editingUser) {
      // Update existing user
      setUsers((prev) =>
        prev.map((u) =>
          u.id === editingUser.id
            ? {
                ...u,
                name: formName.trim(),
                email: formEmail.trim(),
                role: formRole,
                department: formDepartment.trim() || 'General Workspace',
                status: formStatus,
              }
            : u,
        ),
      )
    } else {
      // Create new user
      const newUser = {
        id: `usr-${Date.now()}`,
        name: formName.trim(),
        email: formEmail.trim(),
        avatar: `https://images.unsplash.com/photo-${1534528741775 + Math.floor(Math.random() * 10000)}?w=100&auto=format&fit=crop&q=80`,
        role: formRole,
        department: formDepartment.trim() || 'General Workspace',
        status: formStatus,
        joinedDate: new Date().toLocaleDateString('en-US', {
          month: 'short',
          day: '2-digit',
          year: 'numeric',
        }),
        lastActive: 'Just now',
      }
      setUsers((prev) => [newUser, ...prev])
      setCurrentPage(1)
    }

    setIsModalOpen(false)
  }

  const handleDeleteUser = () => {
    if (!deletingUser) return
    setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id))
    setDeletingUser(null)
    // Adjust page if current page becomes empty
    if (paginatedUsers.length === 1 && currentPage > 1) {
      setCurrentPage((p) => p - 1)
    }
  }

  const handleToggleStatus = (userId) => {
    setUsers((prev) =>
      prev.map((u) => {
        if (u.id === userId) {
          const nextStatus = u.status === 'active' ? 'inactive' : 'active'
          return { ...u, status: nextStatus }
        }
        return u
      }),
    )
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <div className="flex items-center gap-2 text-xs font-medium text-zinc-400 dark:text-zinc-500 mb-1">
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
            <span>User Management</span>
          </h1>
          <p className="text-sm text-zinc-500 dark:text-zinc-400 mt-0.5">
            Manage team roles, access permissions, and workspace memberships.
          </p>
        </div>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={handleOpenAddModal}
            className="inline-flex items-center gap-2 px-4 py-2.5 text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs shadow-blue-600/20 transition-all cursor-pointer"
          >
            <UserPlus className="w-4 h-4" />
            <span>Add Member</span>
          </button>
        </div>
      </div>

      {/* KPI Overview Metric Cards */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            <span>Total Members</span>
            <Users className="w-4 h-4 text-zinc-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-900 dark:text-zinc-100">
            {totalUsersCount}
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            <span>Active</span>
            <span className="w-2 h-2 rounded-full bg-emerald-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-emerald-600 dark:text-emerald-400">
            {activeCount}
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            <span>Inactive</span>
            <span className="w-2 h-2 rounded-full bg-zinc-400" />
          </div>
          <div className="mt-2 text-2xl font-bold text-zinc-600 dark:text-zinc-300">
            {inactiveCount}
          </div>
        </div>

        <div className="p-4 bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-2xl shadow-xs">
          <div className="flex items-center justify-between text-xs font-semibold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">
            <span>Suspended</span>
            <span className="w-2 h-2 rounded-full bg-rose-500" />
          </div>
          <div className="mt-2 text-2xl font-bold text-rose-600 dark:text-rose-400">
            {suspendedCount}
          </div>
        </div>
      </div>

      {/* Main Table Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden">
        {/* Table Toolbar & Filters */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 sm:p-5 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50">
          {/* Search Box */}
          <div className="relative flex-1 max-w-md">
            <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
            <input
              type="text"
              placeholder="Search by name, email, or department..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value)
                setCurrentPage(1)
              }}
              className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm bg-white dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl focus:outline-hidden focus:border-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 shadow-2xs"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          {/* Filter Dropdowns */}
          <div className="flex flex-wrap items-center gap-2.5">
            {/* Role Filter */}
            <CustomDropdown
              value={selectedRole}
              onChange={(val) => {
                setSelectedRole(val)
                setCurrentPage(1)
              }}
              icon={Filter}
              className="py-1.5 px-3 text-xs"
              popoverWidth="w-52"
              options={[
                { value: 'all', label: 'All Roles' },
                { value: 'Super Admin', label: 'Super Admin' },
                { value: 'Lead Developer', label: 'Lead Developer' },
                { value: 'Frontend Developer', label: 'Frontend Developer' },
                { value: 'DevOps Engineer', label: 'DevOps Engineer' },
                { value: 'UI/UX Designer', label: 'UI/UX Designer' },
                { value: 'Product Manager', label: 'Product Manager' },
                { value: 'QA Specialist', label: 'QA Specialist' },
                { value: 'Security Engineer', label: 'Security Engineer' },
              ]}
            />

            {/* Status Filter */}
            <CustomDropdown
              value={selectedStatus}
              onChange={(val) => {
                setSelectedStatus(val)
                setCurrentPage(1)
              }}
              className="py-1.5 px-3 text-xs"
              popoverWidth="w-40"
              options={[
                { value: 'all', label: 'All Status' },
                { value: 'active', label: 'Active', dotColor: 'bg-emerald-500' },
                { value: 'inactive', label: 'Inactive', dotColor: 'bg-zinc-400' },
                { value: 'suspended', label: 'Suspended', dotColor: 'bg-rose-500' },
              ]}
            />

            {(selectedRole !== 'all' || selectedStatus !== 'all' || searchQuery) && (
              <button
                type="button"
                onClick={() => {
                  setSearchQuery('')
                  setSelectedRole('all')
                  setSelectedStatus('all')
                  setCurrentPage(1)
                }}
                className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 font-medium px-2 py-1 transition-colors cursor-pointer"
              >
                Reset
              </button>
            )}
          </div>
        </div>

        {/* Responsive Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/80 dark:bg-zinc-800/40 text-[11px] font-semibold text-zinc-400 dark:text-zinc-500 uppercase tracking-wider">
                <th className="py-3 px-4 sm:px-6">Member</th>
                <th className="py-3 px-4">Role</th>
                <th className="py-3 px-4 hidden sm:table-cell">Department</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 hidden lg:table-cell">Joined</th>
                <th className="py-3 px-4 sm:px-6 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-zinc-200/60 dark:divide-zinc-800/60 text-xs sm:text-sm">
              {paginatedUsers.length > 0 ? (
                paginatedUsers.map((user) => {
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
                          <img
                            src={user.avatar}
                            alt={user.name}
                            className="w-9 h-9 rounded-full object-cover border border-zinc-200 dark:border-zinc-700 shrink-0"
                            onError={(e) => {
                              e.target.style.display = 'none'
                              e.target.nextSibling.style.display = 'flex'
                            }}
                          />
                          <div
                            style={{ display: 'none' }}
                            className="w-9 h-9 rounded-full bg-blue-600 text-white font-semibold text-xs items-center justify-center shrink-0"
                          >
                            {user.name.charAt(0)}
                          </div>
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
                          <span
                            className={`w-1.5 h-1.5 rounded-full ${roleTheme.dot}`}
                          />
                          <span>{user.role}</span>
                        </span>
                      </td>

                      {/* Department Column */}
                      <td className="py-3.5 px-4 hidden sm:table-cell text-zinc-600 dark:text-zinc-300">
                        <span className="truncate max-w-[150px] inline-block">
                          {user.department}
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
                            onClick={() => handleToggleStatus(user.id)}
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

                          {/* Edit Button */}
                          <button
                            type="button"
                            onClick={() => handleOpenEditModal(user)}
                            title="Edit user details"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-950/30 transition-colors cursor-pointer"
                          >
                            <Edit2 className="w-4 h-4" />
                          </button>

                          {/* Delete Button */}
                          <button
                            type="button"
                            onClick={() => setDeletingUser(user)}
                            title="Delete user"
                            className="p-1.5 rounded-lg text-zinc-400 hover:text-rose-600 hover:bg-rose-50 dark:hover:bg-rose-950/30 transition-colors cursor-pointer"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  )
                })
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
                        onClick={() => {
                          setSearchQuery('')
                          setSelectedRole('all')
                          setSelectedStatus('all')
                        }}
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

        {/* Pagination Bar */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-4 sm:px-6 border-t border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50 text-xs">
          <div className="text-zinc-500 dark:text-zinc-400">
            Showing{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {filteredUsers.length === 0 ? 0 : (currentPage - 1) * pageSize + 1}
            </span>{' '}
            to{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {Math.min(currentPage * pageSize, filteredUsers.length)}
            </span>{' '}
            of{' '}
            <span className="font-semibold text-zinc-900 dark:text-zinc-100">
              {filteredUsers.length}
            </span>{' '}
            members
          </div>

          <div className="flex items-center gap-1.5 self-end sm:self-auto">
            <button
              type="button"
              disabled={currentPage <= 1}
              onClick={() => setCurrentPage((p) => p - 1)}
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronLeft className="w-4 h-4" />
            </button>

            <span className="px-2 font-medium text-zinc-700 dark:text-zinc-300">
              Page {currentPage} of {totalPages}
            </span>

            <button
              type="button"
              disabled={currentPage >= totalPages}
              onClick={() => setCurrentPage((p) => p + 1)}
              className="p-1.5 rounded-lg border border-zinc-200 dark:border-zinc-800 text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 disabled:opacity-40 disabled:cursor-not-allowed transition-colors cursor-pointer"
            >
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>

      {/* CRUD Modal: Add / Edit User */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-md bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-5 animate-in zoom-in-95 duration-150">
            {/* Modal Header */}
            <div className="flex items-center justify-between pb-3 border-b border-zinc-100 dark:border-zinc-800">
              <div className="flex items-center gap-2">
                <Sparkles className="w-5 h-5 text-blue-500" />
                <h3 className="font-semibold text-base text-zinc-900 dark:text-zinc-100">
                  {editingUser ? 'Edit Member Details' : 'Add New Team Member'}
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setIsModalOpen(false)}
                className="p-1 rounded-lg text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Modal Form */}
            <form onSubmit={handleSaveUser} className="space-y-4">
              {/* Full Name */}
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Full Name <span className="text-rose-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={formName}
                  onChange={(e) => setFormName(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              {/* Email Address */}
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Email Address <span className="text-rose-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john@grove.dev"
                  value={formEmail}
                  onChange={(e) => setFormEmail(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              {/* Role Dropdown */}
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Role
                </label>
                <CustomDropdown
                  value={formRole}
                  onChange={setFormRole}
                  icon={Shield}
                  className="w-full justify-between py-2"
                  popoverWidth="w-full"
                  options={[
                    { value: 'Super Admin', label: 'Super Admin', dotColor: 'bg-indigo-500' },
                    { value: 'Lead Developer', label: 'Lead Developer', dotColor: 'bg-emerald-500' },
                    { value: 'Frontend Developer', label: 'Frontend Developer', dotColor: 'bg-cyan-500' },
                    { value: 'DevOps Engineer', label: 'DevOps Engineer', dotColor: 'bg-purple-500' },
                    { value: 'UI/UX Designer', label: 'UI/UX Designer', dotColor: 'bg-pink-500' },
                    { value: 'Product Manager', label: 'Product Manager', dotColor: 'bg-amber-500' },
                    { value: 'QA Specialist', label: 'QA Specialist', dotColor: 'bg-teal-500' },
                    { value: 'Security Engineer', label: 'Security Engineer', dotColor: 'bg-rose-500' },
                  ]}
                />
              </div>

              {/* Department */}
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Department / Workspace
                </label>
                <input
                  type="text"
                  placeholder="e.g. Frontend Engineering or Cloud & Infra"
                  value={formDepartment}
                  onChange={(e) => setFormDepartment(e.target.value)}
                  className="w-full px-3.5 py-2 text-sm bg-zinc-50 dark:bg-zinc-800 border border-zinc-200 dark:border-zinc-700 rounded-xl focus:bg-white dark:focus:bg-zinc-900 focus:border-blue-500 text-zinc-900 dark:text-zinc-100 outline-hidden"
                />
              </div>

              {/* Status */}
              <div>
                <label className="block text-xs font-semibold text-zinc-600 dark:text-zinc-400 mb-1.5">
                  Status
                </label>
                <CustomDropdown
                  value={formStatus}
                  onChange={setFormStatus}
                  className="w-full justify-between py-2"
                  popoverWidth="w-full"
                  options={[
                    { value: 'active', label: 'Active', dotColor: 'bg-emerald-500' },
                    { value: 'inactive', label: 'Inactive', dotColor: 'bg-zinc-400' },
                    { value: 'suspended', label: 'Suspended', dotColor: 'bg-rose-500' },
                  ]}
                />
              </div>

              {/* Modal Buttons */}
              <div className="flex items-center justify-end gap-2.5 pt-3 border-t border-zinc-100 dark:border-zinc-800">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 text-xs sm:text-sm font-medium text-white bg-blue-600 hover:bg-blue-500 rounded-xl shadow-xs transition-colors cursor-pointer"
                >
                  {editingUser ? 'Save Changes' : 'Add Member'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Delete Confirmation Modal */}
      {deletingUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-zinc-950/60 backdrop-blur-xs animate-in fade-in duration-150">
          <div className="w-full max-w-sm bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-3xl p-6 shadow-2xl space-y-4 animate-in zoom-in-95 duration-150">
            <div className="w-12 h-12 rounded-2xl bg-rose-500/10 text-rose-500 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>

            <div className="text-center space-y-1">
              <h3 className="font-bold text-base text-zinc-900 dark:text-zinc-100">
                Delete Team Member?
              </h3>
              <p className="text-xs text-zinc-500 dark:text-zinc-400">
                Are you sure you want to delete{' '}
                <strong className="text-zinc-800 dark:text-zinc-200">
                  {deletingUser.name}
                </strong>
                ? This action cannot be undone.
              </p>
            </div>

            <div className="flex items-center gap-2.5 pt-2">
              <button
                type="button"
                onClick={() => setDeletingUser(null)}
                className="flex-1 px-4 py-2 text-xs sm:text-sm font-medium text-zinc-600 dark:text-zinc-400 hover:bg-zinc-100 dark:hover:bg-zinc-800 rounded-xl transition-colors cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDeleteUser}
                className="flex-1 px-4 py-2 text-xs sm:text-sm font-medium text-white bg-rose-600 hover:bg-rose-500 rounded-xl shadow-xs transition-colors cursor-pointer"
              >
                Delete Member
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}
