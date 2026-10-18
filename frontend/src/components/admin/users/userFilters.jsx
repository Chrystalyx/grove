import React from 'react'
import { Search, Filter, X } from 'lucide-react'
import CustomDropdown from '@/components/ui/customDropdown'
import { ROLE_OPTIONS, STATUS_OPTIONS } from '@/components/admin/users/userConstants'

export default function UserFilters({
  searchQuery,
  setSearchQuery,
  selectedRole,
  setSelectedRole,
  selectedStatus,
  setSelectedStatus,
  onReset,
}) {
  const isFiltered = selectedRole !== 'all' || selectedStatus !== 'all' || searchQuery

  return (
    <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 p-4 sm:p-5 border-b border-zinc-200/80 dark:border-zinc-800/80 bg-zinc-50/50 dark:bg-zinc-900/50">
      {/* Search Box */}
      <div className="relative flex-1 max-w-md">
        <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-zinc-400" />
        <input
          type="text"
          placeholder="Search by name, email, or department..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="w-full pl-10 pr-9 py-2 text-xs sm:text-sm bg-white dark:bg-zinc-800/80 border border-zinc-200/80 dark:border-zinc-700/80 rounded-xl focus:outline-hidden focus:border-blue-500 text-zinc-900 dark:text-zinc-100 placeholder:text-zinc-400 shadow-2xs"
        />
        {searchQuery && (
          <button
            type="button"
            onClick={() => setSearchQuery('')}
            className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-600 dark:hover:text-zinc-200 cursor-pointer"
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
          onChange={setSelectedRole}
          icon={Filter}
          className="py-1.5 px-3 text-xs"
          popoverWidth="w-52"
          options={ROLE_OPTIONS}
        />

        {/* Status Filter */}
        <CustomDropdown
          value={selectedStatus}
          onChange={setSelectedStatus}
          className="py-1.5 px-3 text-xs"
          popoverWidth="w-40"
          options={STATUS_OPTIONS}
        />

        {isFiltered && (
          <button
            type="button"
            onClick={onReset}
            className="text-xs text-zinc-500 hover:text-zinc-900 dark:hover:text-zinc-200 font-medium px-2 py-1 transition-colors cursor-pointer"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  )
}
