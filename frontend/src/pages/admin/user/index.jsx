import React, { useState, useMemo, useEffect } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { UserStats, UserToolbar, UserTable, UserDetailModal, UserFormModal } from './components'
import { useGetUsers, useDeleteUser, useGetUserRoles, useCreateUser, useUpdateUser } from './hooks/useUsers'
import PageHeader from '@components/admin/PageHeader'
import { exportRowsToExcel } from '@utils/excelExport'
import useDebounce from '@hooks/useDebounce'

const AdminUsers = () => {
  const { t } = useTranslation()
  const [searchText, setSearchText] = useState('')
  const debouncedSearchText = useDebounce(searchText)
  const [roleFilter, setRoleFilter] = useState('all')
  const [page, setPage] = useState(1)
  const [pageSize, setPageSize] = useState(10)
  const [selectedUser, setSelectedUser] = useState(null)
  const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)
  const [isFormModalVisible, setIsFormModalVisible] = useState(false)
  const [editingUser, setEditingUser] = useState(null)

  const { data, isLoading, isFetching, refetch } = useGetUsers({
    page,
    limit: pageSize,
    role: roleFilter !== 'all' ? roleFilter : undefined,
    search: debouncedSearchText.trim() || undefined
  })
  const { data: roles } = useGetUserRoles()

  const deleteMutation = useDeleteUser()
  const createMutation = useCreateUser()
  const updateMutation = useUpdateUser()
  const users = useMemo(() => {
    const rawUsers = data?.items ?? data ?? []
    return rawUsers.map((user) => ({
      ...user,
      fullName: user?.fullName ?? '',
      email: user?.email ?? '',
      phone: user?.phone ?? '',
      roleName: user?.role?.name ?? ''
    }))
  }, [data])

  const pagination = data?.pagination ?? {}

  useEffect(() => {
    setPage(1)
  }, [debouncedSearchText, roleFilter])

  const roleOptions = useMemo(() => {
    return roles?.items?.map((role) => ({ label: role.name, value: role.id })) ?? []
  }, [roles])

  const handleViewDetail = (user) => {
    setSelectedUser(user)
    setIsDetailModalVisible(true)
  }

  const handleEdit = (user) => {
    setEditingUser(user)
    setIsFormModalVisible(true)
  }

  const handleDelete = (userId) => {
    deleteMutation.mutate(userId, {
      onSuccess: () => toast.success(t('admin.users.messages.deleteSuccess')),
      onError: () => toast.error(t('admin.users.messages.deleteError'))
    })
  }

  const handleCreate = () => {
    setEditingUser(null)
    setIsFormModalVisible(true)
  }

  const handleCloseFormModal = () => {
    setIsFormModalVisible(false)
    setEditingUser(null)
  }

  const handleSubmitUser = (payload) => {
    if (editingUser) {
      updateMutation.mutate(
        { id: editingUser.id, ...payload },
        {
          onSuccess: () => {
            toast.success(t('admin.users.messages.updateSuccess'))
            handleCloseFormModal()
          },
          onError: () => toast.error(t('admin.users.messages.updateError'))
        }
      )
      return
    }

    createMutation.mutate(payload, {
      onSuccess: () => {
        toast.success(t('admin.users.messages.createSuccess'))
        handleCloseFormModal()
      },
      onError: () => toast.error(t('admin.users.messages.createError'))
    })
  }

  const handleRefresh = () => {
    refetch()
  }

  const handleExport = () => {
    const exported = exportRowsToExcel({
      rows: users,
      fileName: 'users',
      sheetName: 'Users',
      columns: [
        { header: t('admin.users.table.name'), value: (item) => item.fullName },
        { header: t('admin.users.table.email'), value: (item) => item.email },
        { header: t('admin.users.table.phone'), value: (item) => item.phone },
        { header: t('admin.users.table.role'), value: (item) => item.roleName },
        {
          header: t('admin.users.table.createdAt'),
          value: (item) => (item.createdAt ? new Date(item.createdAt).toLocaleString() : '')
        },
        {
          header: t('admin.users.table.updatedAt'),
          value: (item) => (item.updatedAt ? new Date(item.updatedAt).toLocaleString() : '')
        }
      ]
    })

    if (!exported) {
      toast.warning(t('admin.users.messages.noDataToExport'))
      return
    }

    toast.success(t('admin.users.messages.exportSuccess'))
  }

  return (
    <>
      <PageHeader
        title={t('admin.users.title')}
        description={t('admin.users.description')}
      />

      <UserStats users={users} loading={isLoading || isFetching} />

      <Card>
        <UserToolbar
          searchText={searchText}
          setSearchText={setSearchText}
          roleFilter={roleFilter}
          setRoleFilter={setRoleFilter}
          roleOptions={roleOptions}
          onCreate={handleCreate}
          onRefresh={handleRefresh}
          onExport={handleExport}
        />

        <UserTable
          users={users}
          loading={isLoading || isFetching}
          pagination={{
            current: pagination?.currentPage ?? page,
            total: pagination?.totalItems ?? users.length,
            pageSize: pagination?.itemsPerPage ?? pageSize
          }}
          onTableChange={(newPage, newPageSize) => {
            setPage(newPage)
            setPageSize(newPageSize)
          }}
          onViewDetail={handleViewDetail}
          onEdit={handleEdit}
          onDelete={handleDelete}
        />
      </Card>

      <UserDetailModal
        visible={isDetailModalVisible}
        user={selectedUser}
        onClose={() => setIsDetailModalVisible(false)}
        onEdit={handleEdit}
      />

      <UserFormModal
        visible={isFormModalVisible}
        user={editingUser}
        roleOptions={roleOptions}
        loading={createMutation.isPending || updateMutation.isPending}
        onClose={handleCloseFormModal}
        onSubmit={handleSubmitUser}
      />
    </>
  )
}

export default AdminUsers