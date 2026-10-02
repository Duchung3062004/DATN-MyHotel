import { useState, useMemo, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate, useParams } from 'react-router-dom'
import { Button, Modal, message, Descriptions } from 'antd'
import { PlusOutlined, ExclamationCircleOutlined } from '@ant-design/icons'
import PageMeta from '@components/stores/PageMeta'
import { ROUTES } from '@constants'
import {
    useGetBookingsQuery,
    useCancelBookingMutation,
    useGetReviewByBookingQuery,
    useCreateReviewMutation,
    useUpdateReviewMutation
} from './hooks'
import { BookingList, BookingFilters, BookingStats, BookingDetailDrawer, BookingReviewModal } from './components'

const MyBookings = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const { id: bookingIdFromUrl } = useParams()
    const [modal, contextHolder] = Modal.useModal()

    const [activeFilter, setActiveFilter] = useState('ALL')
    const [selectedBookingId, setSelectedBookingId] = useState(null)
    const [isDrawerOpen, setIsDrawerOpen] = useState(false)
    const [refundModalOpen, setRefundModalOpen] = useState(false)
    const [refundBooking, setRefundBooking] = useState(null)
    const [isReviewModalOpen, setIsReviewModalOpen] = useState(false)
    const [reviewBooking, setReviewBooking] = useState(null)

    const { data: response, isLoading } = useGetBookingsQuery()
    const cancelBookingMutation = useCancelBookingMutation()
    const createReviewMutation = useCreateReviewMutation()
    const updateReviewMutation = useUpdateReviewMutation()
    const { data: bookingReview, isLoading: isReviewLoading } = useGetReviewByBookingQuery(reviewBooking?.id)

    const bookings = useMemo(() => response?.data?.items || [], [response])

    // Handle URL param for opening drawer
    useEffect(() => {
        if (bookingIdFromUrl) {
            setSelectedBookingId(bookingIdFromUrl)
            setIsDrawerOpen(true)
        } else {
            setIsDrawerOpen(false)
            setSelectedBookingId(null)
        }
    }, [bookingIdFromUrl])

    // Filter counts
    const filterCounts = useMemo(() => ({
        all: bookings.length,
        pending: bookings.filter(b => b.status === 'PENDING').length,
        confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
        cancelled: bookings.filter(b => b.status === 'CANCELLED').length
    }), [bookings])

    // Filtered bookings
    const filteredBookings = useMemo(() => {
        if (activeFilter === 'ALL') return bookings
        return bookings.filter(b => b.status === activeFilter)
    }, [bookings, activeFilter])

    const handleViewBooking = (bookingId) => {
        navigate(`/my-bookings/view/${bookingId}`)
    }

    const handleCloseDrawer = () => {
        navigate('/my-bookings')
    }

    const handleUpdateBooking = () => {
        // TODO: Implement update booking modal/drawer
        message.info(t('common.comingSoon'))
    }

    const formatDate = (date) => {
        if (!date) return '--'
        return new Date(date).toLocaleDateString('vi-VN')
    }

    const formatPrice = (value) => {
        const amount = Number(value || 0)
        return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(amount)
    }

    const getHotelContactValue = (hotel, keys = []) => {
        for (const key of keys) {
            const value = hotel?.[key]
            if (value) return value
        }
        return null
    }

    const handleShowRefundContact = (booking) => {
        if (!booking) return
        setRefundBooking(booking)
        setRefundModalOpen(true)
    }

    const handleCancelBooking = (bookingId) => {
        const targetBooking = bookings.find((item) => item.id === bookingId)
        modal.confirm({
            title: t('booking.cancelConfirmTitle'),
            icon: <ExclamationCircleOutlined />,
            content: t('booking.cancelConfirmContent'),
            okText: t('common.confirm'),
            cancelText: t('common.cancel'),
            okButtonProps: { danger: true },
            onOk: async () => {
                try {
                    await cancelBookingMutation.mutateAsync(bookingId)
                    message.success(t('booking.cancelSuccess'))
                    handleShowRefundContact(targetBooking)
                } catch {
                    message.error(t('booking.cancelError'))
                }
            }
        })
    }

    const handleOpenReviewModal = (booking) => {
        if (!booking?.id) return
        setReviewBooking(booking)
        setIsReviewModalOpen(true)
    }

    const handleCloseReviewModal = () => {
        setIsReviewModalOpen(false)
        setReviewBooking(null)
    }

    const handleSubmitReview = async (values) => {
        if (!reviewBooking?.id) return

        const payload = {
            rating: values.rating,
            comment: values.comment,
            bookingId: reviewBooking.id
        }

        try {
            if (bookingReview?.id) {
                await updateReviewMutation.mutateAsync({
                    reviewId: bookingReview.id,
                    data: payload
                })
                message.success(t('customer.myBookings.reviewModal.updateSuccess'))
            } else {
                await createReviewMutation.mutateAsync(payload)
                message.success(t('customer.myBookings.reviewModal.createSuccess'))
            }
            handleCloseReviewModal()
        } catch {
            message.error(t('customer.myBookings.reviewModal.submitError'))
        }
    }

    return (
        <>
            {contextHolder}
            <PageMeta title={t('nav.myBookings')} />

            <div className="py-6 space-y-6">
                {/* Header */}
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                    <div>
                        <h1 className="text-2xl md:text-3xl font-bold text-gray-900 dark:text-white">
                            {t('nav.myBookings')}
                        </h1>
                    </div>
                    <Button
                        type="primary"
                        icon={<PlusOutlined />}
                        size="large"
                        onClick={() => navigate(ROUTES.ROOMS)}
                        className="h-11 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-0 shadow-lg hover:shadow-xl transition-all"
                    >
                        {t('booking.newBooking')}
                    </Button>
                </div>

                {/* Stats */}
                {bookings.length > 0 && (
                    <BookingStats bookings={bookings} />
                )}

                {/* Filters */}
                {bookings.length > 0 && (
                    <BookingFilters
                        activeFilter={activeFilter}
                        onFilterChange={setActiveFilter}
                        counts={filterCounts}
                    />
                )}

                {/* Booking List */}
                <BookingList
                    bookings={filteredBookings}
                    isLoading={isLoading}
                    onView={handleViewBooking}
                    onCancel={handleCancelBooking}
                    onReview={handleOpenReviewModal}
                />

                {/* Empty state for filtered results */}
                {!isLoading && bookings.length > 0 && filteredBookings.length === 0 && (
                    <div className="text-center py-12">
                        <p className="text-gray-500 dark:text-gray-400">
                            {t('customer.myBookings.noResults', { status: t(`booking.filter.${activeFilter.toLowerCase()}`) })}
                        </p>
                        <Button
                            type="link"
                            onClick={() => setActiveFilter('ALL')}
                            className="mt-2"
                        >
                            {t('booking.filter.showAll')}
                        </Button>
                    </div>
                )}
            </div>

            {/* Booking Detail Drawer */}
            <BookingDetailDrawer
                open={isDrawerOpen}
                onClose={handleCloseDrawer}
                bookingId={selectedBookingId}
                onUpdate={handleUpdateBooking}
                onCancelSuccess={handleShowRefundContact}
            />

            <Modal
                open={refundModalOpen}
                onCancel={() => {
                    setRefundModalOpen(false)
                    setRefundBooking(null)
                }}
                footer={[
                    <Button
                        key="close"
                        type="primary"
                        onClick={() => {
                            setRefundModalOpen(false)
                            setRefundBooking(null)
                        }}
                    >
                        {t('common.close', 'Đóng')}
                    </Button>
                ]}
                title={t('booking.refundContact.title', 'Thông tin liên hệ hoàn tiền')}
                width={760}
            >
                <p className="text-gray-600 dark:text-gray-300 mb-4">
                    {t(
                        'booking.refundContact.subtitle',
                        'Đặt phòng đã được hủy. Vui lòng liên hệ khách sạn theo thông tin bên dưới để được hỗ trợ hoàn lại khoản thanh toán.'
                    )}
                </p>

                <Descriptions
                    bordered
                    size="small"
                    column={1}
                    className="mb-4"
                    items={[
                        {
                            key: 'bookingId',
                            label: t('booking.bookingId'),
                            children: refundBooking?.id || '--'
                        },
                        {
                            key: 'hotelName',
                            label: t('booking.refundContact.hotelName', 'Khách sạn'),
                            children: refundBooking?.room?.hotel?.name || '--'
                        },
                        {
                            key: 'room',
                            label: t('booking.roomInfo'),
                            children: `${refundBooking?.room?.type?.name || '--'} - ${t('booking.roomNumber', {
                                number: refundBooking?.room?.number || '--'
                            })}`
                        },
                        {
                            key: 'stayDate',
                            label: t('booking.refundContact.stayPeriod', 'Thời gian lưu trú'),
                            children: `${formatDate(refundBooking?.checkinDate)} - ${formatDate(refundBooking?.checkoutDate)}`
                        },
                        {
                            key: 'totalPrice',
                            label: t('booking.totalPrice'),
                            children: formatPrice(refundBooking?.totalPrice)
                        },
                        {
                            key: 'paidAmount',
                            label: t('booking.refundContact.paidAmount', 'Đã thanh toán'),
                            children: formatPrice(refundBooking?.payment_amount)
                        }
                    ]}
                />

                <Descriptions
                    bordered
                    size="small"
                    column={1}
                    title={t('booking.hotelInfo')}
                    items={[
                        {
                            key: 'address',
                            label: t('common.address', 'Địa chỉ'),
                            children: refundBooking?.room?.hotel?.address || '--'
                        },
                        {
                            key: 'phone',
                            label: t('common.phone', 'Số điện thoại'),
                            children: getHotelContactValue(refundBooking?.room?.hotel, ['phone', 'hotline']) || '--'
                        },
                        {
                            key: 'email',
                            label: t('common.email', 'Email'),
                            children: refundBooking?.room?.hotel?.email || '--'
                        },
                        {
                            key: 'zalo',
                            label: 'Zalo',
                            children: getHotelContactValue(refundBooking?.room?.hotel, ['phone', 'hotline']) || '--'
                        }
                    ]}
                />
            </Modal>

            <BookingReviewModal
                open={isReviewModalOpen}
                booking={reviewBooking}
                existingReview={bookingReview}
                isFetchingReview={isReviewLoading}
                isSubmitting={createReviewMutation.isPending || updateReviewMutation.isPending}
                onCancel={handleCloseReviewModal}
                onSubmit={handleSubmitReview}
            />
        </>
    )
}

export default MyBookings
