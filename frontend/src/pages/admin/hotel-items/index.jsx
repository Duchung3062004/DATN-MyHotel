import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { exportRowsToExcel } from '@utils/excelExport'
import useDebounce from '../../../hooks/useDebounce'
import { HotelItemStats, HotelItemToolbar, HotelItemTable, HotelItemDetailModal, HotelItemFormDrawer } from './components'
import { useGetHotelItems, useGetHotelOptions, useCreateHotelItem, useUpdateHotelItem, useDeleteHotelItem } from './hooks'

const AdminHotelItems = () => {
    const { t } = useTranslation()

    // Pagination & filters
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchText, setSearchText] = useState('')
    const debouncedSearchText = useDebounce(searchText)
    const [typeFilter, setTypeFilter] = useState('all')
    const [hotelFilter, setHotelFilter] = useState(undefined)
    const [statusFilter, setStatusFilter] = useState('all')

    // Modals
    const [selectedItem, setSelectedItem] = useState(null)
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)

    // Drawer
    const [isDrawerVisible, setIsDrawerVisible] = useState(false)
    const [editingItem, setEditingItem] = useState(null)

    // Fetch data
    const { data, isLoading, isFetching, refetch } = useGetHotelItems({
        page,
        limit: pageSize,
        search: debouncedSearchText.trim() || undefined,
        itemType: typeFilter !== 'all' ? typeFilter : undefined,
        hotelId: hotelFilter || undefined,
        isActive: statusFilter === 'all' ? undefined : statusFilter === 'active'
    })
    const { data: hotelOptions } = useGetHotelOptions()

    // Mutations
    const createMutation = useCreateHotelItem()
    const updateMutation = useUpdateHotelItem()
    const deleteMutation = useDeleteHotelItem()

    const items = useMemo(() => data?.items ?? [], [data])
    const pagination = data?.pagination ?? null

    useEffect(() => {
        setPage(1)
    }, [debouncedSearchText, typeFilter, hotelFilter, statusFilter])

    // --- CRUD Handlers ---

    const handleCreate = useCallback(() => {
        setEditingItem(null)
        setIsDrawerVisible(true)
    }, [])

    const handleEdit = useCallback((item) => {
        setEditingItem(item)
        setIsDrawerVisible(true)
    }, [])

    const handleDrawerClose = useCallback(() => {
        setIsDrawerVisible(false)
        setEditingItem(null)
    }, [])

    const handleFormSubmit = useCallback((values) => {
        if (values.id) {
            updateMutation.mutate(values, {
                onSuccess: () => {
                    toast.success(t('admin.hotelItems.messages.updateSuccess'))
                    handleDrawerClose()
                },
                onError: () => {
                    toast.error(t('admin.hotelItems.messages.updateError'))
                }
            })
        } else {
            createMutation.mutate(values, {
                onSuccess: () => {
                    toast.success(t('admin.hotelItems.messages.createSuccess'))
                    handleDrawerClose()
                },
                onError: () => {
                    toast.error(t('admin.hotelItems.messages.createError'))
                }
            })
        }
    }, [createMutation, updateMutation, handleDrawerClose, t])

    const handleDelete = useCallback((id) => {
        deleteMutation.mutate(id, {
            onSuccess: () => {
                toast.success(t('admin.hotelItems.messages.deleteSuccess'))
            },
            onError: () => {
                toast.error(t('admin.hotelItems.messages.deleteError'))
            }
        })
    }, [deleteMutation, t])

    const handleViewDetail = useCallback((item) => {
        setSelectedItem(item)
        setIsDetailModalVisible(true)
    }, [])

    const handlePageChange = useCallback((newPage, newPageSize) => {
        setPage(newPage)
        setPageSize(newPageSize)
    }, [])

    const handleExport = useCallback(() => {
        const exported = exportRowsToExcel({
            rows: items,
            fileName: 'hotel-items',
            sheetName: 'HotelItems',
            columns: [
                { header: t('admin.hotelItems.table.item'), value: (item) => item.supplyItem?.name ?? '' },
                {
                    header: t('admin.hotelItems.table.itemType'),
                    value: (item) =>
                        item.supplyItem?.itemType
                            ? t(`admin.hotelItems.itemType.${item.supplyItem.itemType}`)
                            : ''
                },
                { header: t('admin.hotelItems.table.hotel'), value: (item) => item.hotel?.name || '' },
                { header: t('admin.hotelItems.table.costPrice'), value: (item) => Number(item.costPrice || 0) },
                { header: t('admin.hotelItems.table.sellPrice'), value: (item) => Number(item.sellPrice || 0) },
                { header: t('admin.hotelItems.table.status'), value: (item) => item.isActive ? t('admin.hotelItems.status.active') : t('admin.hotelItems.status.inactive') },
                { header: t('admin.hotelItems.table.createdAt'), value: (item) => item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '' }
            ]
        })

        if (!exported) {
            toast.warning(t('admin.hotelItems.messages.noDataExport', 'Khong co du lieu de xuat'))
            return
        }

        toast.success(t('admin.hotelItems.messages.exportSuccess', 'Xuat du lieu thanh cong'))
    }, [items, t])

    const isMutating = createMutation.isPending || updateMutation.isPending

    return (
        <>
            <PageMeta title={t('admin.hotelItems.title')} />
            <PageHeader
                title={t('admin.hotelItems.title')}
                subtitle={t('admin.hotelItems.description')}
            />

            {/* Stats */}
            <HotelItemStats />

            {/* Main Table Card */}
            <Card className="rounded-xl shadow-sm">
                <HotelItemToolbar
                    searchText={searchText}
                    setSearchText={setSearchText}
                    typeFilter={typeFilter}
                    setTypeFilter={setTypeFilter}
                    hotelFilter={hotelFilter}
                    setHotelFilter={setHotelFilter}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    onCreate={handleCreate}
                    onRefresh={refetch}
                    onExport={handleExport}
                    refreshing={isFetching}
                />

                <HotelItemTable
                    items={items}
                    loading={isLoading || isFetching}
                    onViewDetail={handleViewDetail}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            </Card>

            {/* Detail Modal */}
            <HotelItemDetailModal
                visible={isDetailModalVisible}
                item={selectedItem}
                onClose={() => setIsDetailModalVisible(false)}
                onEdit={handleEdit}
            />

            {/* Create / Edit Drawer */}
            <HotelItemFormDrawer
                visible={isDrawerVisible}
                item={editingItem}
                onClose={handleDrawerClose}
                onSubmit={handleFormSubmit}
                loading={isMutating}
                hotelOptions={hotelOptions ?? []}
            />
        </>
    )
}

export default AdminHotelItems
