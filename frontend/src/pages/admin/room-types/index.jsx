import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { exportRowsToExcel } from '@utils/excelExport'
import useDebounce from '../../../hooks/useDebounce'
import { RoomTypeStats, RoomTypeToolbar, RoomTypeTable, RoomTypeDetailModal, RoomTypeFormDrawer } from './components'
import {
    useGetRoomTypes,
    useGetRoomTypeById,
    useGetHotelOptions,
    useCreateRoomType,
    useUpdateRoomType,
    useDeleteRoomType
} from './hooks'

const AdminRoomTypes = () => {
    const { t } = useTranslation()

    // Pagination & filters
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchText, setSearchText] = useState('')
    const debouncedSearchText = useDebounce(searchText)
    const [hotelFilter, setHotelFilter] = useState(undefined)

    // Selection & modals
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)
    const [detailRoomTypeId, setDetailRoomTypeId] = useState(null)

    // Drawer
    const [isDrawerVisible, setIsDrawerVisible] = useState(false)
    const [editingRoomType, setEditingRoomType] = useState(null)

    // Fetch data
    const { data, isLoading, isFetching, refetch } = useGetRoomTypes({
        page,
        limit: pageSize,
        search: debouncedSearchText.trim() || undefined,
        hotelId: hotelFilter || undefined
    })
    const { data: hotelOptions } = useGetHotelOptions()

    // Mutations
    const createMutation = useCreateRoomType()
    const updateMutation = useUpdateRoomType()
    const deleteMutation = useDeleteRoomType()

    const roomTypes = useMemo(() => data?.items ?? [], [data])
    const pagination = data?.pagination ?? null

    const {
        data: roomTypeDetail,
        isLoading: isRoomTypeDetailLoading,
        isError: isRoomTypeDetailError
    } = useGetRoomTypeById(detailRoomTypeId, {
        enabled: isDetailModalVisible && !!detailRoomTypeId
    })

    useEffect(() => {
        setPage(1)
    }, [debouncedSearchText, hotelFilter])

    // --- CRUD Handlers ---

    const handleCreate = useCallback(() => {
        setEditingRoomType(null)
        setIsDrawerVisible(true)
    }, [])

    const handleEdit = useCallback((roomType) => {
        setEditingRoomType(roomType)
        setIsDrawerVisible(true)
    }, [])

    const handleDrawerClose = useCallback(() => {
        setIsDrawerVisible(false)
        setEditingRoomType(null)
    }, [])

    const handleFormSubmit = useCallback((values) => {
        if (values.id) {
            updateMutation.mutate(values, {
                onSuccess: () => {
                    toast.success(t('admin.roomTypes.messages.updateSuccess'))
                    handleDrawerClose()
                },
                onError: () => {
                    toast.error(t('admin.roomTypes.messages.updateError'))
                }
            })
        } else {
            createMutation.mutate(values, {
                onSuccess: () => {
                    toast.success(t('admin.roomTypes.messages.createSuccess'))
                    handleDrawerClose()
                },
                onError: () => {
                    toast.error(t('admin.roomTypes.messages.createError'))
                }
            })
        }
    }, [createMutation, updateMutation, handleDrawerClose, t])

    const handleDelete = useCallback((id) => {
        deleteMutation.mutate(id, {
            onSuccess: () => {
                toast.success(t('admin.roomTypes.messages.deleteSuccess'))
            },
            onError: () => {
                toast.error(t('admin.roomTypes.messages.deleteError'))
            }
        })
    }, [deleteMutation, t])

    const handleViewDetail = useCallback((roomType) => {
        setDetailRoomTypeId(roomType?.id ?? null)
        setIsDetailModalVisible(true)
    }, [])

    const handleDetailModalClose = useCallback(() => {
        setIsDetailModalVisible(false)
        setDetailRoomTypeId(null)
    }, [])

    const handlePageChange = useCallback((newPage, newPageSize) => {
        setPage(newPage)
        setPageSize(newPageSize)
    }, [])

    const handleExport = useCallback(() => {
        const exported = exportRowsToExcel({
            rows: roomTypes,
            fileName: 'room-types',
            sheetName: 'RoomTypes',
            columns: [
                { header: t('admin.roomTypes.table.name'), value: (item) => item.name },
                { header: t('admin.roomTypes.table.description', 'Description'), value: (item) => item.description },
                { header: t('admin.roomTypes.table.price'), value: (item) => Number(item.pricePerNight || 0) },
                { header: t('admin.roomTypes.table.hotel'), value: (item) => item.hotel?.name || '' },
                { header: t('admin.roomTypes.table.createdAt'), value: (item) => item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '' }
            ]
        })

        if (!exported) {
            toast.warning(t('admin.roomTypes.messages.noDataExport', 'Khong co du lieu de xuat'))
            return
        }

        toast.success(t('admin.roomTypes.messages.exportSuccess', 'Xuat du lieu thanh cong'))
    }, [roomTypes, t])

    const isMutating = createMutation.isPending || updateMutation.isPending

    return (
        <>
            <PageMeta title={t('admin.roomTypes.title')} />
            <PageHeader
                title={t('admin.roomTypes.title')}
            // subtitle={t('admin.roomTypes.description')}
            />

            {/* Stats */}
            <RoomTypeStats />

            {/* Main Table Card */}
            <Card className="rounded-xl shadow-sm">
                <RoomTypeToolbar
                    searchText={searchText}
                    setSearchText={setSearchText}
                    hotelFilter={hotelFilter}
                    setHotelFilter={setHotelFilter}
                    onCreate={handleCreate}
                    onRefresh={refetch}
                    onExport={handleExport}
                    refreshing={isFetching}
                />

                <RoomTypeTable
                    roomTypes={roomTypes}
                    loading={isLoading || isFetching}
                    onViewDetail={handleViewDetail}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            </Card>

            {/* Detail Modal */}
            <RoomTypeDetailModal
                visible={isDetailModalVisible}
                roomType={roomTypeDetail}
                loading={isRoomTypeDetailLoading}
                loadError={isRoomTypeDetailError}
                onClose={handleDetailModalClose}
                onEdit={handleEdit}
            />

            {/* Create / Edit Drawer */}
            <RoomTypeFormDrawer
                visible={isDrawerVisible}
                roomType={editingRoomType}
                onClose={handleDrawerClose}
                onSubmit={handleFormSubmit}
                loading={isMutating}
                hotelOptions={hotelOptions ?? []}
            />
        </>
    )
}

export default AdminRoomTypes
