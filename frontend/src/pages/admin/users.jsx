import React, { useState, useMemo } from 'react'
import { UserPlus } from 'lucide-react'
import { useToast } from '@/context/toastContext'
import ConfirmDialog from '@/components/ui/confirmDialog'
import UserKpiCards from '@/components/admin/users/userKpiCards'
import UserFilters from '@/components/admin/users/userFilters'
import UserTable from '@/components/admin/users/userTable'
import UserPagination from '@/components/admin/users/userPagination'
import UserModal from '@/components/admin/users/userModal'
import ChangePasswordModal from '@/components/admin/users/changePasswordModal'
import { ROLE_CONFIG } from '@/components/admin/users/userConstants'
import { userService } from '@/services/index'
import useApi from '@/hooks/useApi'
import { useAuth } from '@/context/authContext'
import LiquidWaveSpinner from '@/context/liquidWaveSpinner'

export { ROLE_CONFIG }

export default function UsersPage() {
  const toast = useToast()
  const { user: currentUser, verifySession } = useAuth()
  const { data: apiUsers, loading, error, refetch } = useApi(() => userService.getUsers({ limit: 100 }))

  const users = useMemo(() => {
    if (!apiUsers) return []
    const rows = Array.isArray(apiUsers) ? apiUsers : apiUsers.data || []
    return rows.map((u) => ({
      id: u.id,
      name: u.name,
      email: u.email,
      avatar: u.avatar || '',
      role: u.role || 'Frontend Developer',
      status: u.status || 'active',
      joinedDate: u.createdAt
        ? new Date(u.createdAt).toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' })
        : '',
      lastActive: u.lastActive || 'N/A',
    }))
  }, [apiUsers])

  const [searchQuery, setSearchQuery] = useState('')
  const [selectedRole, setSelectedRole] = useState('all')
  const [selectedStatus, setSelectedStatus] = useState('all')
  const [currentPage, setCurrentPage] = useState(1)
  const pageSize = 5

  const [isModalOpen, setIsModalOpen] = useState(false)
  const [editingUser, setEditingUser] = useState(null)
  const [deletingUser, setDeletingUser] = useState(null)
  const [passwordUser, setPasswordUser] = useState(null)

  const [formName, setFormName] = useState('')
  const [formEmail, setFormEmail] = useState('')
  const [formAvatar, setFormAvatar] = useState('')
  const [formRole, setFormRole] = useState('Frontend Developer')
  const [formStatus, setFormStatus] = useState('active')

  const filteredUsers = useMemo(() => {
    return users.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase())
      const matchesRole = selectedRole === 'all' || user.role === selectedRole
      const matchesStatus = selectedStatus === 'all' || user.status === selectedStatus
      return matchesSearch && matchesRole && matchesStatus
    })
  }, [users, searchQuery, selectedRole, selectedStatus])

  const totalPages = Math.ceil(filteredUsers.length / pageSize) || 1
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize
    return filteredUsers.slice(start, start + pageSize)
  }, [filteredUsers, currentPage, pageSize])

  const handleOpenAddModal = () => {
    setEditingUser(null)
    setFormName('')
    setFormEmail('')
    setFormAvatar('')
    setFormRole('Frontend Developer')
    setFormStatus('active')
    setIsModalOpen(true)
  }

  const handleOpenEditModal = (user) => {
    setEditingUser(user)
    setFormName(user.name)
    setFormEmail(user.email)
    setFormAvatar(user.avatar || '')
    setFormRole(user.role)
    setFormStatus(user.status)
    setIsModalOpen(true)
  }

  const handleSaveUser = async (e) => {
    e.preventDefault()
    if (!formName.trim() || !formEmail.trim()) return

    try {
      if (editingUser) {
        await userService.updateUser(editingUser.id, {
          name: formName.trim(),
          email: formEmail.trim(),
          avatar: formAvatar.trim() || null,
          role: formRole,
          status: formStatus,
        })
        if (currentUser && currentUser.id === editingUser.id && verifySession) {
          await verifySession()
        }
        toast.success('User updated successfully', `Profile for ${formName.trim()} has been saved.`)
      } else {
        await userService.createUser({
          username: formEmail.split('@')[0],
          name: formName.trim(),
          email: formEmail.trim(),
          avatar: formAvatar.trim() || null,
          password: 'ChangeMe123!',
          role: formRole,
          status: formStatus,
        })
        setCurrentPage(1)
        toast.success('User added successfully', `${formName.trim()} is now registered as ${formRole}.`)
      }
      setIsModalOpen(false)
      refetch()
    } catch (err) {
      toast.error('Operation failed', err?.response?.data?.message || err.message)
    }
  }

  const handleDeleteUser = async () => {
    if (!deletingUser) return
    try {
      const deletedName = deletingUser.name
      await userService.deleteUser(deletingUser.id)
      setDeletingUser(null)
      toast.error('User deleted successfully', `${deletedName} has been removed from the system.`)
      if (paginatedUsers.length === 1 && currentPage > 1) {
        setCurrentPage((p) => p - 1)
      }
      refetch()
    } catch (err) {
      toast.error('Delete failed', err?.response?.data?.message || err.message)
    }
  }

  const handleChangePassword = async ({ userId, currentPassword, newPassword, confirmPassword }) => {
    try {
      await userService.changePassword(userId, {
        currentPassword,
        newPassword,
        confirmPassword,
      })
      toast.success(
        'Password berhasil diubah',
        `Password untuk ${passwordUser?.name || 'pengguna'} telah diperbarui.`
      )
    } catch (err) {
      toast.error('Gagal mengubah password', err?.response?.data?.message || err.message)
      throw err
    }
  }

  const handleToggleStatus = async (userId) => {
    const user = users.find((u) => u.id === userId)
    if (!user) return
    const nextStatus = user.status === 'active' ? 'inactive' : 'active'
    try {
      await userService.updateUser(userId, { status: nextStatus })
      refetch()
    } catch (err) {
      toast.error('Status update failed', err?.response?.data?.message || err.message)
    }
  }

  const handleResetFilters = () => {
    setSearchQuery('')
    setSelectedRole('all')
    setSelectedStatus('all')
    setCurrentPage(1)
  }

  if (loading) {
    return (
      <div className="flex items-center justify-center p-12">
        <LiquidWaveSpinner size="md" words={["Loading user data...", "Preparing directory..."]} />
      </div>
    )
  }

  if (error) {
    return (
      <div className="text-center py-16 text-sm text-zinc-500">
        <p>Failed to load users: {error}</p>
        <button type="button" onClick={refetch} className="mt-3 text-blue-600 hover:underline text-xs font-medium">
          Retry
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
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

      <UserKpiCards
        totalUsersCount={users.length}
        activeCount={users.filter((u) => u.status === 'active').length}
        inactiveCount={users.filter((u) => u.status === 'inactive').length}
        suspendedCount={users.filter((u) => u.status === 'suspended').length}
      />

      <div className="bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800/80 rounded-3xl shadow-xs overflow-hidden">
        <UserFilters
          searchQuery={searchQuery}
          setSearchQuery={(q) => { setSearchQuery(q); setCurrentPage(1) }}
          selectedRole={selectedRole}
          setSelectedRole={(r) => { setSelectedRole(r); setCurrentPage(1) }}
          selectedStatus={selectedStatus}
          setSelectedStatus={(s) => { setSelectedStatus(s); setCurrentPage(1) }}
          onReset={handleResetFilters}
        />

        <UserTable
          paginatedUsers={paginatedUsers}
          loading={loading}
          onToggleStatus={handleToggleStatus}
          onEditUser={handleOpenEditModal}
          onDeleteUser={setDeletingUser}
          onChangePassword={setPasswordUser}
          onResetFilters={handleResetFilters}
        />

        <UserPagination
          currentPage={currentPage}
          totalPages={totalPages}
          totalItems={filteredUsers.length}
          pageSize={pageSize}
          onPageChange={setCurrentPage}
        />
      </div>

      <UserModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        editingUser={editingUser}
        formName={formName}
        setFormName={setFormName}
        formEmail={formEmail}
        setFormEmail={setFormEmail}
        formAvatar={formAvatar}
        setFormAvatar={setFormAvatar}
        formRole={formRole}
        setFormRole={setFormRole}
        formStatus={formStatus}
        setFormStatus={setFormStatus}
        onSaveUser={handleSaveUser}
      />

      <ConfirmDialog
        isOpen={!!deletingUser}
        title="Remove Team Member?"
        description={`Are you sure you want to remove ${deletingUser?.name}? This action is permanent and cannot be undone.`}
        confirmText="Yes, Remove Member"
        cancelText="Cancel"
        variant="destructive"
        onConfirm={handleDeleteUser}
        onClose={() => setDeletingUser(null)}
      />

      <ChangePasswordModal
        isOpen={!!passwordUser}
        user={passwordUser}
        onClose={() => setPasswordUser(null)}
        onSubmitPassword={handleChangePassword}
      />
    </div>
  )
}
