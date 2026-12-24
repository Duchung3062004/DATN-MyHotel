import React, { useState, useMemo, useCallback } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { exportRowsToExcel } from '@utils/excelExport'
import { BookingStats, BookingToolbar, BookingTable, BookingDetailModal, BookingFormDrawer, BookingRoomPickerModal } from './components'
import { useGetBookings, useGetBookingById, useCreateBooking, useUpdateBooking, useDeleteBooking, useQuickConfirmBooking, useRecordBookingPayment, useCreateBookingOrders, useUpdateBookingChargeMutation, useDeleteBookingChargeMutation, useGetCurrentUserDetail } from './hooks'
import { useSelector } from 'react-redux'
import { selectUser } from '@/store/slices/authSlice'
import { isBookingConflictError } from '@/utils/bookingAvailability'

const AdminBookings = () => {
    const { t } = useTranslation()

    // Pagination & filters
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [statusFilter, setStatusFilter] = useState('all')
    const [hotelFilter, setHotelFilter] = useState(undefined)
    const [dateRange, setDateRange] = useState(null)
    const userData = useSelector(selectUser)

    // Selection & modals
    const [selectedRowKeys, setSelectedRowKeys] = useState([])
    const [selectedBooking, setSelectedBooking] = useState(null)
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)
    const [isRoomPickerVisible, setIsRoomPickerVisible] = useState(false)

    // Drawer
    const [isDrawerVisible, setIsDrawerVisible] = useState(false)
    const [editingBooking, setEditingBooking] = useState(null)
    const [prefilledRoomContext, setPrefilledRoomContext] = useState(null)

    const apiFilters = useMemo(() => ({
        page,
        limit: pageSize,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        hotelId: hotelFilter || undefined,
        startDate: dateRange?.[0] ? dateRange[0].format('YYYY-MM-DD') : undefined,
        endDate: dateRange?.[1] ? dateRange[1].format('YYYY-MM-DD') : undefined
    }), [page, pageSize, statusFilter, hotelFilter, dateRange])

    // Fetch data
    const { data, isLoading, isFetching, refetch } = useGetBookings(apiFilters)

    // Mutations
    const createMutation = useCreateBooking()
    const updateMutation = useUpdateBooking()
    const deleteMutation = useDeleteBooking()
    const quickConfirmMutation = useQuickConfirmBooking()
    const recordPaymentMutation = useRecordBookingPayment()
    const createOrdersMutation = useCreateBookingOrders()
    const updateChargeMutation = useUpdateBookingChargeMutation()
    const deleteChargeMutation = useDeleteBookingChargeMutation()

    const bookings = useMemo(() => data?.items ?? [], [data])

    const { data: bookingDetail } = useGetBookingById(selectedBooking?.id, {
        enabled: isDetailModalVisible && !!selectedBooking?.id
    })
    const { data: currentUserDetail, isLoading: isLoadingCurrentUserDetail } = useGetCurrentUserDetail(userData?.id, {
        enabled: isRoomPickerVisible && !!userData?.id
    })

    const detailBooking = bookingDetail ?? selectedBooking
    const pagination = data?.pagination ?? null
    const defaultHotelId = useMemo(
        () => currentUserDetail?.hotelStaffPositions?.find((item) => item?.isActive)?.hotelId,
        [currentUserDetail]
    )

    const handleStatusChange = useCallback((val) => {
        setStatusFilter(val)
        setPage(1)
    }, [])

    const handleHotelChange = useCallback((val) => {
        setHotelFilter(val)
        setPage(1)
    }, [])

    const handleDateRangeChange = useCallback((val) => {
        setDateRange(val)
        setPage(1)
    }, [])

    // --- CRUD Handlers ---

    const handleCreate = useCallback(() => {
        setEditingBooking(null)
        setPrefilledRoomContext(null)
        setIsRoomPickerVisible(true)
    }, [])

    const handleEdit = useCallback((booking) => {
        setEditingBooking(booking)
        setIsDrawerVisible(true)
    }, [])

    const handleDrawerClose = useCallback(() => {
        setIsDrawerVisible(false)
        setEditingBooking(null)
        setPrefilledRoomContext(null)
    }, [])

    const handleRoomPickerClose = useCallback(() => {
        setIsRoomPickerVisible(false)
    }, [])

    const handleBookNow = useCallback((room, selectedDates) => {
        setPrefilledRoomContext({
            hotelId: room?.hotelId || room?.hotel?.id,
            roomId: room?.id,
            dateRange: selectedDates,
            room
        })
        setIsRoomPickerVisible(false)
        setIsDrawerVisible(true)
    }, [])

    const handleFormSubmit = useCallback((values) => {
        const mutation = values.id ? updateMutation : createMutation
        mutation.mutate(values, {
            onSuccess: () => {
                toast.success(t(values.id ? 'admin.bookings.messages.updateSuccess' : 'admin.bookings.messages.createSuccess'))
                handleDrawerClose()
            },
            onError: (error) => {
                toast.error(isBookingConflictError(error)
                    ? t('unit.booking.dateConflict')
                    : error?.response?.data?.message || t(values.id ? 'admin.bookings.messages.updateError' : 'admin.bookings.messages.createError'))
            }
        })
    }, [createMutation, updateMutation, handleDrawerClose, t])

    const handleDelete = useCallback((id) => {
        deleteMutation.mutate(id, {
            onSuccess: () => {
                toast.success(t('admin.bookings.messages.deleteSuccess'))
            },
            onError: () => {
                toast.error(t('admin.bookings.messages.deleteError'))
            }
        })
    }, [deleteMutation, t])

    const handleViewDetail = useCallback((booking) => {
        setSelectedBooking(booking)
        setIsDetailModalVisible(true)
    }, [])

    const handleQuickConfirm = useCallback(async (booking, nextStatus) => {
        try {
            await quickConfirmMutation.mutateAsync({
                id: booking.id,
                status: nextStatus
            })
            toast.success(t('admin.bookings.messages.quickConfirmSuccess', 'Xác nhận booking thành công'))
        } catch (error) {
            toast.error(isBookingConflictError(error)
                ? t('unit.booking.dateConflict')
                : error?.response?.data?.message || t('admin.bookings.messages.quickConfirmError', 'Không thể xác nhận booking'))
        }
    }, [quickConfirmMutation, t])

    const handleRecordPayment = useCallback(async (booking, paymentPayload) => {
        try {
            const result = await recordPaymentMutation.mutateAsync({ id: booking.id, ...paymentPayload })
            if (result.paymentUrl) {
                window.location.assign(result.paymentUrl)
                return
            }
            toast.success(t('admin.bookings.messages.recordPaymentSuccess', 'Ghi nhận thanh toán thành công'))
        } catch (error) {
            toast.error(error?.response?.data?.message || t('admin.bookings.messages.recordPaymentError', 'Không thể ghi nhận thanh toán'))
            return false
        }
    }, [recordPaymentMutation, t])

    const handleCreateOrder = useCallback(async ({ booking, items }) => {
        try {
            await createOrdersMutation.mutateAsync({
                bookingId: booking.id,
                items
            })
            toast.success(t('admin.bookings.messages.createOrderSuccess', 'Ghi nhận order thành công'))
        } catch (error) {
            toast.error(error?.response?.data?.message || t('admin.bookings.messages.createOrderError', 'Không thể ghi nhận order'))
            throw error
        }
    }, [createOrdersMutation, t])

    const handleUpdateChargeQuantity = useCallback(async ({ chargeId, quantity, bookingId }) => {
        try {
            await updateChargeMutation.mutateAsync({ chargeId, quantity, bookingId })
            toast.success(t('admin.bookings.messages.chargeUpdateSuccess'))
        } catch (error) {
            toast.error(error?.response?.data?.message || t('admin.bookings.messages.chargeUpdateError'))
            throw error
        }
    }, [updateChargeMutation, t])

    const handleDeleteCharge = useCallback(async ({ chargeId, bookingId }) => {
        try {
            await deleteChargeMutation.mutateAsync({ chargeId, bookingId })
            toast.success(t('admin.bookings.messages.chargeDeleteSuccess'))
        } catch (error) {
            toast.error(error?.response?.data?.message || t('admin.bookings.messages.chargeDeleteError'))
            throw error
        }
    }, [deleteChargeMutation, t])

    const handlePageChange = useCallback((newPage, newPageSize) => {
        setPage(newPage)
        setPageSize(newPageSize)
    }, [])

    const handleExport = useCallback(() => {
        const exported = exportRowsToExcel({
            rows: bookings,
            fileName: 'bookings',
            sheetName: 'Bookings',
            columns: [
                { header: t('admin.bookings.table.customer'), value: (item) => item.customer?.fullName || '' },
                { header: t('admin.bookings.export.phone', 'So dien thoai'), value: (item) => item.customer?.phone || '' },
                { header: t('admin.bookings.export.hotel', 'Khach san'), value: (item) => item.room?.hotel?.name || '' },
                { header: t('admin.bookings.table.room'), value: (item) => `${item.room?.number || ''} - ${item.room?.type?.name || ''}` },
                { header: t('admin.bookings.export.checkin', 'Check-in'), value: (item) => item.checkinDate ? new Date(item.checkinDate).toLocaleDateString('vi-VN') : '' },
                { header: t('admin.bookings.export.checkout', 'Check-out'), value: (item) => item.checkoutDate ? new Date(item.checkoutDate).toLocaleDateString('vi-VN') : '' },
                { header: t('admin.bookings.table.totalPrice'), value: (item) => Number(item.totalPrice || 0) },
                { header: t('admin.bookings.export.discount', 'Giam gia'), value: (item) => Number(item.discountAmount || 0) },
                { header: t('admin.bookings.table.status'), value: (item) => t(`admin.bookings.status.${item.status}`) },
                { header: t('admin.bookings.table.bookingDate'), value: (item) => item.bookingDate ? new Date(item.bookingDate).toLocaleDateString('vi-VN') : '' }
            ]
        })

        if (!exported) {
            toast.warning(t('admin.bookings.messages.noDataExport', 'Không có dữ liệu để xuất'))
            return
        }

        toast.success(t('admin.bookings.messages.exportSuccess', 'Xuất dữ liệu thành công'))
    }, [bookings, t])

    const [isRefreshing, setIsRefreshing] = useState(false)

    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true)
        try {
            await refetch()
        } finally {
            setIsRefreshing(false)
        }
    }, [refetch])

    const isMutating = createMutation.isPending || updateMutation.isPending

    return (
        <>
            <PageMeta title={t('admin.bookings.title')} />
            <PageHeader
                title={t('admin.bookings.title')}
            />

            {/* Stats */}
            <BookingStats bookings={bookings} />

            {/* Main Table Card */}
            <Card className="rounded-xl shadow-sm">
                <BookingToolbar
                    statusFilter={statusFilter}
                    setStatusFilter={handleStatusChange}
                    setHotelFilter={handleHotelChange}
                    dateRange={dateRange}
                    setDateRange={handleDateRangeChange}
                    onCreate={handleCreate}
                    onRefresh={handleRefresh}
                    onExport={handleExport}
                    refreshing={isRefreshing || isFetching}
                />

                <BookingTable
                    bookings={bookings}
                    loading={isLoading}
                    selectedRowKeys={selectedRowKeys}
                    onSelectionChange={setSelectedRowKeys}
                    onViewDetail={handleViewDetail}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onQuickConfirm={handleQuickConfirm}
                    onRecordPayment={handleRecordPayment}
                    onCreateOrder={handleCreateOrder}
                    actionLoading={
                        quickConfirmMutation.isPending ||
                        recordPaymentMutation.isPending ||
                        createOrdersMutation.isPending
                    }
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            </Card>

            {/* Detail Modal */}
            <BookingDetailModal
                visible={isDetailModalVisible}
                booking={detailBooking}
                onClose={() => setIsDetailModalVisible(false)}
                onUpdateChargeQuantity={handleUpdateChargeQuantity}
                onDeleteCharge={handleDeleteCharge}
                chargeActionLoading={
                    updateChargeMutation.isPending ||
                    deleteChargeMutation.isPending
                }
            />

            {/* Create / Edit Drawer */}
            <BookingFormDrawer
                visible={isDrawerVisible}
                booking={editingBooking}
                onClose={handleDrawerClose}
                onSubmit={handleFormSubmit}
                loading={isMutating}
                prefilledHotelId={!editingBooking ? prefilledRoomContext?.hotelId : undefined}
                prefilledRoomId={!editingBooking ? prefilledRoomContext?.roomId : undefined}
                prefilledRoom={!editingBooking ? prefilledRoomContext?.room : null}
                prefilledDateRange={!editingBooking ? prefilledRoomContext?.dateRange : null}
            />

            <BookingRoomPickerModal
                visible={isRoomPickerVisible}
                onClose={handleRoomPickerClose}
                defaultHotelId={hotelFilter || defaultHotelId}
                loadingDefaultHotel={isLoadingCurrentUserDetail}
                onBookNow={handleBookNow}
            />
        </>
    )
}

export default AdminBookings
