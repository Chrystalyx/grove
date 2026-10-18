import React, { useState, useMemo } from 'react'
import { UserPlus } from 'lucide-react'
import { useToast } from '@/context/toastContext'
import ConfirmDialog from '@/components/ui/confirmDialog'
import UserKpiCards from '@/components/admin/users/userKpiCards'
import UserFilters from '@/components/admin/users/userFilters'
import UserTable from '@/components/admin/users/userTable'
import UserPagination from '@/components/admin/users/userPagination'
import UserModal from '@/components/admin/users/userModal'
import { initialUsers } from '@/components/admin/users/userConstants'

export { initialUsers }

export default function UsersPage() {
  const toast = useToast()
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
      toast.success('User berhasil diperbarui', `Data ${formName.trim()} telah berhasil disimpan.`)
    } else {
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
      toast.success('User berhasil ditambahkan', `${formName.trim()} kini terdaftar sebagai ${formRole}.`)
    }

    setIsModalOpen(false)
  }

  const handleDeleteUser = () => {
    if (!deletingUser) return
    const deletedName = deletingUser.name
    setUsers((prev) => prev.filter((u) => u.id !== deletingUser.id))
    setDeletingUser(null)
    toast.error('User berhasil dihapus', `${deletedName} telah dihapus dari sistem.`)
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

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedRole('all')
    setSelectedStatus('all')
    setCurrentPage(1)
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Page Header Bar */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 pb-1">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100 flex items-center gap-2.5">
            <span>User Management</span>
          </h1>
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
      <UserKpiCards
        totalUsersCount={users.length}
        activeCount={users.filter((u) => u.status === 'active').length}
        inactiveCount={users.filter((u) => u.status === 'inactive').length}
        suspendedCount={users.filter((u) => u.status === 'suspended').length}
      />

      {/* Main Table Card */}
      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden">
        {/* Table Toolbar & Filters */}
        <UserFilters
          searchQuery={searchQuery}
          setSearchQuery={(q) => {
            setSearchQuery(q)
            setCurrentPage(1)
          }}
          selectedRole={selectedRole}
          setSelectedRole={(r) => {
            setSelectedRole(r)
            setCurrentPage(1)
          }}
          selectedStatus={selectedStatus}
          setSelectedStatus={(s) => {
            setSelectedStatus(s)
            setCurrentPage(1)
          }}
          onReset={handleResetFilters}
        />

        {/* Responsive Table */}
        <UserTable
          paginatedUsers={paginatedUsers}
          onToggleStatus={handleToggleStatus}
          onEditUser={handleOpenEditModal}
          onDeleteUser={setDeletingUser}
          onResetFilters={handleResetFilters}
        />

        {/* Pagination Bar */}
        <UserPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredUsers.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      {/* CRUD Modal: Add / Edit User */}
      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingUser={editingUser}
        formName={formName}
        setFormName={setFormName}
        formEmail={formEmail}
        setFormEmail={setFormEmail}
        formRole={formRole}
        setFormRole={setFormRole}
        formDepartment={formDepartment}
        setFormDepartment={setFormDepartment}
        formStatus={formStatus}
        setFormStatus={setFormStatus}
        onSaveUser={handleSaveUser}
      />

      {/* Reusable ConfirmDialog Component */}
      <ConfirmDialog
        isOpen={!!deletingUser}
        title="Hapus Anggota Tim?"
        description={`Apakah Anda yakin ingin menghapus ${deletingUser?.name}? Tindakan ini bersifat permanen dan tidak dapat dibatalkan.`}
        confirmText="Ya, Hapus Member"
        cancelText="Batal"
        variant="destructive"
        onConfirm={handleDeleteUser}
        onClose={() => setDeletingUser(null)}
      />
    </div>
  )
}
