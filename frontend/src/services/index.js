import apiClient from '@/lib/api'

export const authService = {
  login: async (credentials) => {
    const res = await apiClient.post('/auth/login', credentials)
    return res.data
  },
  getCurrentUser: async () => {
    const res = await apiClient.get('/auth/me')
    return res.data
  },
  logout: async () => {
    const res = await apiClient.post('/auth/logout')
    return res.data
  },
  changePassword: async (passwords) => {
    const res = await apiClient.put('/auth/password', passwords)
    return res.data
  },
}

export const workspaceService = {
  getWorkspaces: async (params = {}) => {
    const res = await apiClient.get('/admin/workspaces', { params })
    return res.data
  },
  getWorkspaceById: async (id) => {
    const res = await apiClient.get(`/admin/workspaces/${id}`)
    return res.data
  },
  createWorkspace: async (payload) => {
    const res = await apiClient.post('/admin/workspaces', payload)
    return res.data
  },
  updateWorkspace: async (id, payload) => {
    const res = await apiClient.put(`/admin/workspaces/${id}`, payload)
    return res.data
  },
  deleteWorkspace: async (id) => {
    const res = await apiClient.delete(`/admin/workspaces/${id}`)
    return res.data
  },
  addMember: async (workspaceId, payload) => {
    const res = await apiClient.post(`/admin/workspaces/${workspaceId}/members`, payload)
    return res.data
  },
  removeMember: async (workspaceId, userId) => {
    const res = await apiClient.delete(`/admin/workspaces/${workspaceId}/members/${userId}`)
    return res.data
  },
}

export const taskService = {
  getTasks: async (params = {}) => {
    const res = await apiClient.get('/admin/tasks', { params })
    return res.data
  },
  getTaskById: async (id) => {
    const res = await apiClient.get(`/admin/tasks/${id}`)
    return res.data
  },
  createTask: async (payload) => {
    const res = await apiClient.post('/admin/tasks', payload)
    return res.data
  },
  updateTask: async (id, payload) => {
    const res = await apiClient.put(`/admin/tasks/${id}`, payload)
    return res.data
  },
  reorderTask: async (id, payload) => {
    const res = await apiClient.patch(`/admin/tasks/${id}/reorder`, payload)
    return res.data
  },
  deleteTask: async (id) => {
    const res = await apiClient.delete(`/admin/tasks/${id}`)
    return res.data
  },
  addComment: async (taskId, payload) => {
    const res = await apiClient.post(`/admin/tasks/${taskId}/comments`, payload)
    return res.data
  },
  deleteComment: async (commentId) => {
    const res = await apiClient.delete(`/admin/tasks/comments/${commentId}`)
    return res.data
  },
}

export const invoiceService = {
  getKpis: async () => {
    const res = await apiClient.get('/admin/invoices/kpi')
    return res.data
  },
  getInvoices: async (params = {}) => {
    const res = await apiClient.get('/admin/invoices', { params })
    return res.data
  },
  getInvoiceById: async (id) => {
    const res = await apiClient.get(`/admin/invoices/${id}`)
    return res.data
  },
  createInvoice: async (payload) => {
    const res = await apiClient.post('/admin/invoices', payload)
    return res.data
  },
  updateStatus: async (id, status) => {
    const res = await apiClient.patch(`/admin/invoices/${id}/status`, { status })
    return res.data
  },
  deleteInvoice: async (id) => {
    const res = await apiClient.delete(`/admin/invoices/${id}`)
    return res.data
  },
}

export const financeService = {
  getKpis: async () => {
    const res = await apiClient.get('/admin/finance/kpi')
    return res.data
  },
  getTransactions: async (params = {}) => {
    const res = await apiClient.get('/admin/finance/transactions', { params })
    return res.data
  },
  createTransaction: async (payload) => {
    const res = await apiClient.post('/admin/finance/transactions', payload)
    return res.data
  },
  getCashFlow: async () => {
    const res = await apiClient.get('/admin/finance/cashflow')
    return res.data
  },
  getExpenseBreakdown: async () => {
    const res = await apiClient.get('/admin/finance/expense-breakdown')
    return res.data
  },
}

export const userService = {
  getUsers: async (params = {}) => {
    const res = await apiClient.get('/admin/users', { params })
    return res.data
  },
  getUserById: async (id) => {
    const res = await apiClient.get(`/admin/users/${id}`)
    return res.data
  },
  createUser: async (payload) => {
    const res = await apiClient.post('/admin/users', payload)
    return res.data
  },
  updateUser: async (id, payload) => {
    const res = await apiClient.put(`/admin/users/${id}`, payload)
    return res.data
  },
  deleteUser: async (id) => {
    const res = await apiClient.delete(`/admin/users/${id}`)
    return res.data
  },
  changePassword: async (id, payload) => {
    const res = await apiClient.put(`/admin/users/${id}/password`, payload)
    return res.data
  },
  updateAvatar: async (id, avatar) => {
    const res = await apiClient.put(`/admin/users/${id}/avatar`, { avatar })
    return res.data
  },
}

export const calendarService = {
  getEvents: async (params = {}) => {
    const res = await apiClient.get('/admin/calendar/events', { params })
    return res.data
  },
  createEvent: async (payload) => {
    const res = await apiClient.post('/admin/calendar/events', payload)
    return res.data
  },
  updateEvent: async (id, payload) => {
    const res = await apiClient.put(`/admin/calendar/events/${id}`, payload)
    return res.data
  },
  deleteEvent: async (id) => {
    const res = await apiClient.delete(`/admin/calendar/events/${id}`)
    return res.data
  },
  getGoogleAuthUrl: async () => {
    const res = await apiClient.get('/admin/calendar/google/auth-url')
    return res.data
  },
  getGoogleStatus: async () => {
    const res = await apiClient.get('/admin/calendar/google/status')
    return res.data
  },
  syncGoogleCalendar: async () => {
    const res = await apiClient.post('/admin/calendar/google/sync')
    return res.data
  },
  disconnectGoogleCalendar: async () => {
    const res = await apiClient.post('/admin/calendar/google/disconnect')
    return res.data
  },
}

export const contentService = {
  list: async (params = {}) => {
    const res = await apiClient.get('/admin/content', { params })
    return res.data
  },
  approve: async (id) => {
    const res = await apiClient.post(`/admin/content/${id}/approve`)
    return res.data
  },
  reject: async (id, reason = '') => {
    const res = await apiClient.post(`/admin/content/${id}/reject`, { reason })
    return res.data
  },
  publish: async (id) => {
    const res = await apiClient.post(`/admin/content/${id}/publish`)
    return res.data
  },
  retry: async (id) => {
    const res = await apiClient.post(`/admin/content/${id}/retry`)
    return res.data
  },
  remove: async (id) => {
    const res = await apiClient.delete(`/admin/content/${id}`)
    return res.data
  },
  getMediaSummary: async () => {
    const res = await apiClient.get('/admin/content/media-summary')
    return res.data
  },
  exportBackup: async (category = 'all') => {
    const res = await apiClient.get('/admin/content/export', {
      params: { category },
      responseType: 'blob',
    })
    const dateStamp = new Date().toISOString().slice(0, 10)
    const filename = `grove-content-backup-${category}-${dateStamp}.zip`
    const blobUrl = window.URL.createObjectURL(new Blob([res.data], { type: 'application/zip' }))
    const link = document.createElement('a')
    link.href = blobUrl
    link.setAttribute('download', filename)
    document.body.appendChild(link)
    link.click()
    link.remove()
    window.URL.revokeObjectURL(blobUrl)
    return { ok: true, filename }
  },
}

export const analyticsService = {
  getOverview: async () => {
    const res = await apiClient.get('/admin/analytics/overview')
    return res.data
  },
  getInquiries: async (params = {}) => {
    const res = await apiClient.get('/admin/analytics/inquiries', { params })
    return res.data
  },
  createInquiry: async (payload) => {
    const res = await apiClient.post('/admin/analytics/inquiries', payload)
    return res.data
  },
  updateInquiryStatus: async (id, status) => {
    const res = await apiClient.patch(`/admin/analytics/inquiries/${id}/status`, { status })
    return res.data
  },
  deleteInquiry: async (id) => {
    const res = await apiClient.delete(`/admin/analytics/inquiries/${id}`)
    return res.data
  },
  getChannels: async () => {
    const res = await apiClient.get('/admin/analytics/channels')
    return res.data
  },
  getTopPages: async () => {
    const res = await apiClient.get('/admin/analytics/top-pages')
    return res.data
  },
  getCityTraffic: async () => {
    const res = await apiClient.get('/admin/analytics/city-traffic')
    return res.data
  },
}

export const websiteContentService = {
  getPublicStudioProfile: async () => {
    const res = await apiClient.get('/website-content/studio-profile')
    return res.data
  },
  getContent: async (params = {}) => {
    const res = await apiClient.get('/admin/website-content', { params })
    return res.data
  },
  updateContent: async (items) => {
    const res = await apiClient.put('/admin/website-content', { items })
    return res.data
  },
  getSeo: async (params = {}) => {
    const res = await apiClient.get('/admin/website-content/seo', { params })
    return res.data
  },
  updateSeo: async (path, payload) => {
    const encoded = encodeURIComponent(path)
    const res = await apiClient.put(`/admin/website-content/seo/${encoded}`, payload)
    return res.data
  },
  getSitemapXml: async () => {
    const res = await apiClient.get('/admin/website-content/sitemap.xml')
    return res.data
  },
  getRobotsTxt: async () => {
    const res = await apiClient.get('/admin/website-content/robots.txt')
    return res.data
  },
}


export const projectService = {
  getProjects: async (params = {}) => {
    const res = await apiClient.get('/projects', { params })
    return res.data
  },
  getAdminProjects: async (params = {}) => {
    const res = await apiClient.get('/admin/projects', { params })
    return res.data
  },
  getProjectBySlug: async (slugOrId) => {
    const res = await apiClient.get(`/projects/${slugOrId}`)
    return res.data
  },
  createProject: async (payload) => {
    const res = await apiClient.post('/admin/projects', payload)
    return res.data
  },
  updateProject: async (id, payload) => {
    const res = await apiClient.put(`/admin/projects/${id}`, payload)
    return res.data
  },
  translateProject: async (id, targetLang = 'en', force = false) => {
    const res = await apiClient.post(`/admin/projects/${id}/translate`, {
      targetLang,
      force,
    })
    return res.data
  },
  deleteProject: async (id) => {
    const res = await apiClient.delete(`/admin/projects/${id}`)
    return res.data
  },
}

export const blogService = {
  getBlogs: async (params = {}) => {
    const res = await apiClient.get('/blogs', { params })
    return res.data
  },
  getAdminBlogs: async (params = {}) => {
    const res = await apiClient.get('/admin/blogs', { params })
    return res.data
  },
  getBlogBySlug: async (slugOrId) => {
    const res = await apiClient.get(`/blogs/${slugOrId}`)
    return res.data
  },
  createBlog: async (payload) => {
    const res = await apiClient.post('/admin/blogs', payload)
    return res.data
  },
  updateBlog: async (id, payload) => {
    const res = await apiClient.put(`/admin/blogs/${id}`, payload)
    return res.data
  },
  deleteBlog: async (id) => {
    const res = await apiClient.delete(`/admin/blogs/${id}`)
    return res.data
  },
}

export const virtualOfficeAiService = {
  getRouterStatus: async () => {
    const res = await apiClient.get('/admin/virtual-office/router-status')
    return res.data
  },
  getTools: async () => {
    const res = await apiClient.get('/admin/virtual-office/tools')
    return res.data
  },
  getSkills: async (refresh = false) => {
    const res = await apiClient.get('/admin/virtual-office/skills', {
      params: refresh ? { refresh: '1' } : undefined,
    })
    return res.data
  },
  getSkillDetail: async (skillId) => {
    const res = await apiClient.get(`/admin/virtual-office/skills/${encodeURIComponent(skillId)}`)
    return res.data
  },
  installSkill: async (packageSlug) => {
    const res = await apiClient.post('/admin/virtual-office/skills/install', { packageSlug })
    return res.data
  },
  getAgents: async () => {
    const res = await apiClient.get('/admin/virtual-office/agents')
    return res.data
  },
  createAgent: async (payload) => {
    const res = await apiClient.post('/admin/virtual-office/agents', payload)
    return res.data
  },
  updateAgent: async (id, payload) => {
    const res = await apiClient.put(`/admin/virtual-office/agents/${id}`, payload)
    return res.data
  },
  deleteAgent: async (id) => {
    const res = await apiClient.delete(`/admin/virtual-office/agents/${id}`)
    return res.data
  },
  getAgentTasks: async (agentId) => {
    const res = await apiClient.get(`/admin/virtual-office/agents/${agentId}/tasks`)
    return res.data
  },
  assignTask: async (agentId, payload) => {
    const res = await apiClient.post(`/admin/virtual-office/agents/${agentId}/tasks`, payload)
    return res.data
  },
  approveTask: async (taskId) => {
    const res = await apiClient.post(`/admin/virtual-office/tasks/${taskId}/approve`)
    return res.data
  },
  rejectTask: async (taskId) => {
    const res = await apiClient.post(`/admin/virtual-office/tasks/${taskId}/reject`)
    return res.data
  },
}

export const catalogueService = {
  getCatalogue: async (params = {}) => {
    const res = await apiClient.get('/catalogue', { params })
    return res.data
  },
  getCatalogueJson: async (activeOnly = false) => {
    const res = await apiClient.get('/catalogue/json', {
      params: activeOnly ? { activeOnly: 'true' } : undefined,
    })
    return res.data
  },
  estimateProject: async (payload) => {
    const res = await apiClient.post('/catalogue/estimate', payload)
    return res.data
  },
  createItem: async (payload) => {
    const res = await apiClient.post('/admin/catalogue', payload)
    return res.data
  },
  updateItem: async (id, payload) => {
    const res = await apiClient.put(`/admin/catalogue/${id}`, payload)
    return res.data
  },
  deleteItem: async (id, force = false) => {
    const res = await apiClient.delete(`/admin/catalogue/${id}`, {
      params: force ? { force: 'true' } : undefined,
    })
    return res.data
  },
  importJson: async (payload) => {
    const res = await apiClient.post('/admin/catalogue/import', payload)
    return res.data
  },
}

export const sdlcService = {
  getGlobalOverview: async () => {
    const res = await apiClient.get('/admin/sdlc/overview')
    return res.data
  },
  getWorkspaceSdlc: async (workspaceId) => {
    const res = await apiClient.get(`/admin/sdlc/workspaces/${workspaceId}`)
    return res.data
  },
  initializeWorkspaceSdlc: async (workspaceId) => {
    const res = await apiClient.post(`/admin/sdlc/workspaces/${workspaceId}/initialize`)
    return res.data
  },
  exportDossier: async (workspaceId) => {
    const res = await apiClient.get(`/admin/sdlc/workspaces/${workspaceId}/export`)
    return res.data
  },
  syncPhaseToCalendar: async (phaseId) => {
    const res = await apiClient.post(`/admin/sdlc/phases/${phaseId}/sync-calendar`)
    return res.data
  },
  draftProjectFromSdlc: async (workspaceId) => {
    const res = await apiClient.post(`/admin/sdlc/workspaces/${workspaceId}/draft-project`)
    return res.data
  },
  draftBlogFromSdlc: async (workspaceId) => {
    const res = await apiClient.post(`/admin/sdlc/workspaces/${workspaceId}/draft-blog`)
    return res.data
  },
  updatePhase: async (phaseId, payload) => {
    const res = await apiClient.put(`/admin/sdlc/phases/${phaseId}`, payload)
    return res.data
  },
  createDocument: async (phaseId, payload) => {
    const res = await apiClient.post(`/admin/sdlc/phases/${phaseId}/documents`, payload)
    return res.data
  },
  updateDocument: async (docId, payload) => {
    const res = await apiClient.put(`/admin/sdlc/documents/${docId}`, payload)
    return res.data
  },
  deleteDocument: async (docId, force = false) => {
    const res = await apiClient.delete(`/admin/sdlc/documents/${docId}`, {
      params: force ? { force: 'true' } : undefined,
    })
    return res.data
  },
}

export const integrationsService = {
  getStatus: async () => {
    const res = await apiClient.get('/admin/integrations/status')
    return res.data
  },
  getDiagnostics: async () => {
    const res = await apiClient.get('/admin/integrations/diagnostics')
    return res.data
  },
  exportBackupJson: async () => {
    const res = await apiClient.get('/admin/integrations/backup')
    return res.data
  },
  getStudioProfile: async () => {
    const res = await apiClient.get('/admin/integrations/studio-profile')
    return res.data
  },
  updateStudioProfile: async (payload) => {
    const res = await apiClient.put('/admin/integrations/studio-profile', payload)
    return res.data
  },
  getLighthouseHistory: async (limit = 10) => {
    const res = await apiClient.get('/admin/integrations/lighthouse', {
      params: { limit },
    })
    return res.data
  },
  runLighthouseAudit: async (payload) => {
    const res = await apiClient.post('/admin/integrations/lighthouse/run', payload)
    return res.data
  },
  getGa4Overview: async (range = '7d') => {
    const res = await apiClient.get('/admin/integrations/ga4/overview', {
      params: { range },
    })
    return res.data
  },
}

export const crmService = {
  getOverview: async () => {
    const res = await apiClient.get('/admin/crm/overview')
    return res.data
  },
  getLeads: async (params = {}) => {
    const res = await apiClient.get('/admin/crm/leads', { params })
    return res.data
  },
  getLeadDetail: async (id) => {
    const res = await apiClient.get(`/admin/crm/leads/${id}`)
    return res.data
  },
  createLead: async (payload) => {
    const res = await apiClient.post('/admin/crm/leads', payload)
    return res.data
  },
  importLeads: async (rows) => {
    const res = await apiClient.post('/admin/crm/leads/import', { rows })
    return res.data
  },
  discoverOpenStreetMap: async (payload) => {
    const res = await apiClient.post('/admin/crm/leads/discover-osm', payload)
    return res.data
  },
  discoverWebSearch: async (payload) => {
    const res = await apiClient.post('/admin/crm/leads/discover-web', payload)
    return res.data
  },
  updateLead: async (id, payload) => {
    const res = await apiClient.put(`/admin/crm/leads/${id}`, payload)
    return res.data
  },
  deleteLead: async (id) => {
    const res = await apiClient.delete(`/admin/crm/leads/${id}`)
    return res.data
  },
  auditLead: async (id, language = 'id') => {
    const res = await apiClient.post(`/admin/crm/leads/${id}/audit`, { language })
    return res.data
  },
  buildOutreach: async (id, payload = {}) => {
    const res = await apiClient.post(`/admin/crm/leads/${id}/outreach`, payload)
    return res.data
  },
  sendOfficialWhatsApp: async (id, payload = {}) => {
    const res = await apiClient.post(`/admin/crm/leads/${id}/whatsapp-send`, payload)
    return res.data
  },
  addNote: async (id, note) => {
    const res = await apiClient.post(`/admin/crm/leads/${id}/notes`, { note })
    return res.data
  },
  convertToWorkspace: async (id, payload = {}) => {
    const res = await apiClient.post(`/admin/crm/leads/${id}/convert`, payload)
    return res.data
  },
}
