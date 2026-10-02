import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { Card, message } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { exportRowsToExcel } from '@utils/excelExport'
import { RoomStats, RoomToolbar, RoomTable, RoomDetailModal, RoomFormDrawer } from './components'
import { useGetRooms, useDeleteRoom, useCreateRoom, useUpdateRoom, useSyncRoomImages } from './hooks'
import useDebounce from '../../../hooks/useDebounce'
import { useToastify } from '../../../hooks/useToastify'

const AdminRooms = () => {
    const { t } = useTranslation()
    const showToastByCode = useToastify()

    // Pagination & filters state
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchText, setSearchText] = useState('')
    const debouncedSearchText = useDebounce(searchText)
    const [statusFilter, setStatusFilter] = useState('all')
    const [hotelFilter, setHotelFilter] = useState(undefined)

    // Modals
    const [selectedRoom, setSelectedRoom] = useState(null)
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)
    const [isDrawerVisible, setIsDrawerVisible] = useState(false)
    const [editingRoom, setEditingRoom] = useState(null)

    // Fetch rooms from API
    const { data, isLoading, isFetching, refetch } = useGetRooms({
        page,
        limit: pageSize,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        hotelId: hotelFilter || undefined,
        search: debouncedSearchText.trim() || undefined
    })

    const rooms = useMemo(() => data?.items ?? [], [data])
    const pagination = data?.pagination ?? null
    const deleteMutation = useDeleteRoom()
    const createMutation = useCreateRoom()
    const updateMutation = useUpdateRoom()
    const syncRoomImagesMutation = useSyncRoomImages()

    useEffect(() => {
        setPage(1)
    }, [debouncedSearchText, statusFilter, hotelFilter])

    // Handlers
    const handleViewDetail = useCallback((room) => {
        setSelectedRoom(room)
        setIsDetailModalVisible(true)
    }, [])

    const handleEdit = useCallback((room) => {
        setEditingRoom(room)
        setIsDrawerVisible(true)
    }, [])

    const handleDelete = useCallback((roomId) => {
        deleteMutation.mutate(roomId, {
            onSuccess: () => {
                toast.success(t('admin.rooms.messages.deleteSuccess', 'Xoa phong thanh cong'))
            },
            onError: () => {
                toast.error(t('admin.rooms.messages.deleteError', 'Xoa phong that bai'))
            }
        })
    }, [deleteMutation, t])

    const handleCreate = useCallback(() => {
        setEditingRoom(null)
        setIsDrawerVisible(true)
    }, [])

    const handleDrawerClose = useCallback(() => {
        setIsDrawerVisible(false)
        setEditingRoom(null)
    }, [])

    const handleFormSubmit = useCallback(async (values) => {
        if (values.id) {
            const { id, roomImageChanges, ...roomPayload } = values
            try {
                await syncRoomImagesMutation.mutateAsync({
                    roomId: id,
                    deleteImageIds: roomImageChanges?.deleteImageIds || [],
                    upsertImages: roomImageChanges?.upsertImages || []
                })
            } catch (err) {
                showToastByCode(err?.response?.data?.code)
                return
            }

            updateMutation.mutate({ id, ...roomPayload }, {
                onSuccess: () => {
                    showToastByCode('UPDATE_ROOM_SUCCESS')
                    handleDrawerClose()
                },
                onError: (err) => {
                    showToastByCode(err?.response?.data?.code)
                }
            })
        } else {
            createMutation.mutate(values, {
                onSuccess: () => {
                    showToastByCode('CREATE_ROOM_SUCCESS')
                    handleDrawerClose()
                },
                onError: (err) => {
                    showToastByCode(err?.response?.data?.code)
                }
            })
        }
    }, [createMutation, updateMutation, syncRoomImagesMutation, handleDrawerClose, showToastByCode])

    const handlePageChange = useCallback((newPage, newPageSize) => {
        setPage(newPage)
        setPageSize(newPageSize)
    }, [])

    const handleExport = useCallback(() => {
        const exported = exportRowsToExcel({
            rows: rooms,
            fileName: 'rooms',
            sheetName: 'Rooms',
            columns: [
                { header: t('admin.rooms.table.roomNumber'), value: (item) => item.number },
                { header: t('admin.rooms.table.hotel'), value: (item) => item.hotel?.name || '' },
                { header: t('admin.rooms.table.type', 'Type'), value: (item) => item.type?.name || '' },
                { header: t('admin.rooms.table.floor'), value: (item) => item.floor },
                { header: t('admin.rooms.table.capacity'), value: (item) => item.capacity },
                { header: t('admin.rooms.table.price'), value: (item) => Number(item.type?.pricePerNight || 0) },
                { header: t('admin.rooms.table.status'), value: (item) => item.status },
                { header: t('admin.rooms.table.createdAt'), value: (item) => item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '' }
            ]
        })

        if (!exported) {
            message.warning(t('admin.rooms.messages.noDataExport', 'Khong co du lieu de xuat'))
            return
        }

        message.success(t('admin.rooms.messages.exportSuccess', 'Xuat du lieu thanh cong'))
    }, [rooms, t])

    return (
        <>
            <PageMeta title={t('admin.rooms.title')} />
            <PageHeader
                title={t('admin.rooms.title')}
                subtitle={t('admin.rooms.description')}
            />

            {/* Stats Cards */}
            <RoomStats />

            {/* Main Table Card */}
            <Card className="rounded-xl shadow-sm">
                <RoomToolbar
                    searchText={searchText}
                    setSearchText={setSearchText}
                    statusFilter={statusFilter}
                    setStatusFilter={setStatusFilter}
                    hotelFilter={hotelFilter}
                    setHotelFilter={setHotelFilter}
                    onCreate={handleCreate}
                    onRefresh={refetch}
                    onExport={handleExport}
                    refreshing={isFetching}
                />

                <RoomTable
                    rooms={rooms}
                    loading={isLoading || isFetching}
                    onViewDetail={handleViewDetail}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            </Card>

            {/* Detail Modal */}
            <RoomDetailModal
                visible={isDetailModalVisible}
                room={selectedRoom}
                onClose={() => setIsDetailModalVisible(false)}
                onEdit={handleEdit}
            />

            <RoomFormDrawer
                visible={isDrawerVisible}
                room={editingRoom}
                onClose={handleDrawerClose}
                onSubmit={handleFormSubmit}
                loading={createMutation.isPending || updateMutation.isPending || syncRoomImagesMutation.isPending}
            />
        </>
    )
}

export default AdminRooms
