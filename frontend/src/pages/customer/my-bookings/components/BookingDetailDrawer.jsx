import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Drawer, Button, Divider, Spin, Modal, message, Rate } from 'antd'
import { CalendarOutlined, EnvironmentOutlined, HomeOutlined, UserOutlined, PhoneOutlined, MailOutlined, CopyOutlined, CloseOutlined, EditOutlined, ExclamationCircleOutlined, LoadingOutlined, CreditCardOutlined } from '@ant-design/icons'
import { FaBed, FaUserFriends, FaHotel } from 'react-icons/fa'
import { MdOutlineBalcony } from 'react-icons/md'
import dayjs from 'dayjs'
import BookingStatusBadge from './BookingStatusBadge'
import { useGetBookingByIdQuery, useCancelBookingMutation } from '../hooks'
import { ROUTES } from '@constants'

const BookingDetailDrawer = ({ open, onClose, bookingId, onUpdate, onCancelSuccess }) => {
    const { t } = useTranslation()
    const navigate = useNavigate()

    const { data: response, isLoading } = useGetBookingByIdQuery(bookingId)
    const cancelBookingMutation = useCancelBookingMutation()

    const booking = response?.data?.booking || response?.data

    const formatPrice = (price) => {
        const num = Number(price)
        if (!Number.isFinite(num)) return '--'
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(num)
    }

    const formatDateTime = (date) => {
        if (!date) return '--'
        return dayjs(date).format('DD/MM/YYYY HH:mm')
    }

    const formatDate = (date) => {
        if (!date) return '--'
        return dayjs(date).format('DD/MM/YYYY')
    }

    const formatPaymentMethod = (method) => {
        if (!method) return '--'
        return t(`booking.paymentMethod.${String(method).toLowerCase()}`, method)
    }

    const formatPaymentStatus = (status) => {
        if (!status) return '--'
        return t(`booking.paymentStatus.${String(status).toLowerCase()}`, status)
    }

    const getRentalDays = () => {
        if (booking?.rentalDay) return Number(booking.rentalDay)
        if (!booking?.checkinDate || !booking?.checkoutDate) return 0
        return Math.max(dayjs(booking.checkoutDate).diff(dayjs(booking.checkinDate), 'day'), 0)
    }

    const copyBookingId = () => {
        navigator.clipboard.writeText(booking?.id || '')
        message.success(t('common.copied'))
    }

    const handleCancel = () => {
        Modal.confirm({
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
                    onCancelSuccess?.(booking)
                    onClose()
                } catch {
                    message.error(t('booking.cancelError'))
                }
            }
        })
    }
    const payments = booking?.paymentSummary?.payments || booking?.payments || []
    const paymentSummary = booking?.paymentSummary

    const canModify = booking?.status === 'PENDING'
    const remainingAmount = Math.max(Number(paymentSummary?.remaining ?? booking?.totalPrice ?? 0), 0)
    const canPay = (booking?.status === 'PENDING' || booking?.status === 'CONFIRMED') && remainingAmount > 0

    const hotel = booking?.room?.hotel
    const room = booking?.room
    const roomType = room?.type
    const customer = booking?.customer
    const charges = booking?.charges || []

    const handleGoToPayment = () => {
        if (!booking?.id) return
        navigate(ROUTES.PAYMENT_PAGE, {
            state: {
                bookingId: booking.id,
                amount: remainingAmount,
                roomName: `${roomType?.name || 'Room'} - ${room?.number || '--'}`,
                checkIn: booking.checkinDate,
                checkOut: booking.checkoutDate,
                paymentScope: 'BALANCE_ONLY',
                originalTotalAmount: Number(booking.totalPrice) || 0
            }
        })
    }

    return (
        <Drawer
            title={null}
            open={open}
            onClose={onClose}
            width={860}
            destroyOnHidden
            className="booking-detail-drawer"
            styles={{
                body: { padding: 0 },
                header: { display: 'none' }
            }}
        >
            {isLoading ? (
                <div className="flex items-center justify-center h-full">
                    <Spin indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />} />
                </div>
            ) : !booking ? (
                <div className="flex items-center justify-center h-full text-gray-500">
                    {t('common.notFound')}
                </div>
            ) : (
                <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
                    {/* Header with Hotel Banner */}
                    <div className="relative h-48 overflow-hidden">
                        <img
                            src={hotel?.bannerURL || '/placeholder-hotel.jpg'}
                            alt={hotel?.name}
                            className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-linear-to-t from-black/80 via-black/40 to-transparent" />

                        {/* Close Button */}
                        <button
                            onClick={onClose}
                            className="absolute top-4 right-4 w-10 h-10 bg-black/30 backdrop-blur-sm rounded-full flex items-center justify-center text-white hover:bg-black/50 transition-colors"
                        >
                            <CloseOutlined />
                        </button>

                        {/* Status Badge */}
                        <div className="absolute top-4 left-4">
                            <BookingStatusBadge status={booking.status} size="large" />
                        </div>

                        {/* Hotel Info Overlay */}
                        <div className="absolute bottom-0 left-0 right-0 p-5 text-white">
                            <div className="flex items-center gap-2 mb-2">
                                <FaHotel className="text-xl" />
                                <h2 className="font-bold text-xl">{hotel?.name}</h2>
                            </div>
                            <div className="flex items-center gap-1 text-sm text-gray-200">
                                <EnvironmentOutlined />
                                <span>{hotel?.address}</span>
                            </div>
                        </div>
                    </div>

                    {/* Content */}
                    <div className="flex-1 overflow-y-auto p-5 space-y-5">
                        {/* Booking ID */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center justify-between">
                                <div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                                        {t('booking.bookingId')}
                                    </div>
                                    <div className="font-mono text-sm text-gray-900 dark:text-white truncate max-w-[280px]">
                                        {booking.id}
                                    </div>
                                </div>
                                <Button
                                    type="text"
                                    icon={<CopyOutlined />}
                                    onClick={copyBookingId}
                                    className="text-gray-500"
                                />
                            </div>
                            <div className="text-xs text-gray-400 mt-2">
                                {t('booking.bookedOn')}: {formatDateTime(booking.createdAt || booking.bookingDate)}
                            </div>
                        </div>

                        {/* Room Info */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-2 mb-3">
                                <HomeOutlined className="text-blue-500" />
                                <span className="font-semibold text-gray-800 dark:text-gray-200">
                                    {t('booking.roomInfo')}
                                </span>
                            </div>

                            <div className="flex items-start justify-between mb-3">
                                <div>
                                    <h4 className="font-semibold text-gray-900 dark:text-white text-lg">
                                        {roomType?.name}
                                    </h4>
                                    <p className="text-sm text-gray-500 dark:text-gray-400">
                                        {t('booking.roomNumber', { number: room?.number })} • {t('booking.floor')} {room?.floor}
                                    </p>
                                </div>
                            </div>

                            {/* Room Features */}
                            <div className="flex items-center gap-4 py-3 px-4 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                                <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                                    <FaBed className="text-blue-500" />
                                    <span className="text-sm">{room?.bedSingle || 0} {t('unit.features.bedSingle')}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                                    <FaBed className="text-indigo-500" />
                                    <span className="text-sm">{room?.bedDouble || 0} {t('unit.features.bedDouble')}</span>
                                </div>
                                <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                                    <FaUserFriends className="text-green-500" />
                                    <span className="text-sm">{room?.capacity || 0}</span>
                                </div>
                                {room?.hasBalcony && (
                                    <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                                        <MdOutlineBalcony className="text-orange-500" />
                                    </div>
                                )}
                            </div>
                        </div>

                        {/* Check-in/Check-out */}
                        <div className="grid grid-cols-2 gap-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4 border border-blue-100 dark:border-blue-800">
                                <div className="flex items-center gap-2 text-blue-600 dark:text-blue-400 mb-2">
                                    <CalendarOutlined />
                                    <span className="text-sm font-medium">{t('booking.checkIn')}</span>
                                </div>
                                <div className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatDate(booking.checkinDate)}
                                </div>
                            </div>
                            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-2xl p-4 border border-indigo-100 dark:border-indigo-800">
                                <div className="flex items-center gap-2 text-indigo-600 dark:text-indigo-400 mb-2">
                                    <CalendarOutlined />
                                    <span className="text-sm font-medium">{t('booking.checkOut')}</span>
                                </div>
                                <div className="text-xl font-bold text-gray-900 dark:text-white">
                                    {formatDate(booking.checkoutDate)}
                                </div>
                            </div>
                        </div>

                        {/* Guest Info */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-2 mb-3">
                                <UserOutlined className="text-green-500" />
                                <span className="font-semibold text-gray-800 dark:text-gray-200">
                                    {t('booking.guestInfo')}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <div className="flex items-center gap-3">
                                    <UserOutlined className="text-gray-400" />
                                    <span className="text-gray-900 dark:text-white">{customer?.fullName}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <MailOutlined className="text-gray-400" />
                                    <span className="text-gray-600 dark:text-gray-300">{customer?.email}</span>
                                </div>
                                <div className="flex items-center gap-3">
                                    <PhoneOutlined className="text-gray-400" />
                                    <span className="text-gray-600 dark:text-gray-300">{customer?.phone}</span>
                                </div>
                            </div>
                        </div>

                        {/* Payment Info */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-2 mb-3">
                                <span className="font-semibold text-gray-800 dark:text-gray-200">
                                    {t('booking.paymentInfo')}
                                </span>
                            </div>

                            <div className="space-y-2">
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">{t('booking.unitPrice')}</span>
                                    <span className="text-gray-700 dark:text-gray-300">{formatPrice(booking.unitPrice)}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">{t('booking.rentalDays')}</span>
                                    <span className="text-gray-700 dark:text-gray-300">{getRentalDays()} {t('booking.nights', { count: getRentalDays() })}</span>
                                </div>
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">{t('booking.roomAmount')}</span>
                                    <span className="text-gray-700 dark:text-gray-300">{formatPrice(booking.roomSubtotal || booking.roomAmount)}</span>
                                </div>
                                {Number(booking.extraAmount) > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-gray-500 dark:text-gray-400">{t('booking.extraAmount')}</span>
                                        <span className="text-gray-700 dark:text-gray-300">+{formatPrice(booking.extraAmount)}</span>
                                    </div>
                                )}
                                {Number(booking.discountAmount) > 0 && (
                                    <div className="flex justify-between text-sm">
                                        <span className="text-green-600 dark:text-green-400">{t('booking.discountAmount')}</span>
                                        <span className="text-green-600 dark:text-green-400">-{formatPrice(booking.discountAmount)}</span>
                                    </div>
                                )}
                                <div className="flex justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">{t('booking.paymentState')}</span>
                                    <span className="text-gray-700 dark:text-gray-300">{formatPaymentStatus(paymentSummary?.paymentStatus || booking.paymentStatus)}</span>
                                </div>

                                <Divider className="my-3" />

                                <div className="flex justify-between">
                                    <span className="font-semibold text-gray-800 dark:text-gray-200">{t('booking.totalPrice')}</span>
                                    <span className="text-2xl font-bold text-blue-600 dark:text-blue-400">
                                        {formatPrice(booking.totalPrice)}
                                    </span>
                                </div>
                            </div>
                        </div>

                        {/* Extra Charges */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                                {t('booking.chargesTitle')}
                            </div>
                            {charges.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">{t('booking.noCharges')}</p>
                            ) : (
                                <div className="space-y-3">
                                    {charges.map((charge) => (
                                        <div
                                            key={charge.id}
                                            className="rounded-xl border border-gray-100 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-700/40"
                                        >
                                            <div className="flex items-start justify-between gap-3">
                                                <div>
                                                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                                                        {charge?.hotelItem?.supplyItem?.name || '--'}
                                                    </p>
                                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                                        {charge?.hotelItem?.supplyItem?.category || '--'} • {formatDateTime(charge?.chargedAt)}
                                                    </p>
                                                </div>
                                                <div className="text-right">
                                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                                        {t('booking.chargeQuantity')}: {Number(charge?.quantity || 0)}
                                                    </p>
                                                    <p className="text-sm text-gray-700 dark:text-gray-300">
                                                        {t('booking.unitPrice')}: {formatPrice(charge?.unitPrice)}
                                                    </p>
                                                    <p className="font-semibold text-blue-600 dark:text-blue-400">
                                                        {formatPrice(charge?.amount)}
                                                    </p>
                                                </div>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Payment Transactions */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                                {t('booking.paymentTransactions')}
                            </div>
                            {payments.length === 0 ? (
                                <p className="text-sm text-gray-500 dark:text-gray-400">{t('booking.noPayments')}</p>
                            ) : (
                                <div className="space-y-3">
                                    {payments.map((payment) => (
                                        <div
                                            key={payment.id}
                                            className="rounded-xl border border-gray-100 dark:border-gray-700 p-3 bg-gray-50 dark:bg-gray-700/40"
                                        >
                                            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2 text-sm">
                                                <p className="text-gray-700 dark:text-gray-300">
                                                    {t('booking.paymentMethodLabel')}: {formatPaymentMethod(payment.method)}
                                                </p>
                                                <p className="text-gray-700 dark:text-gray-300">
                                                    {t('booking.paymentStatusLabel')}: {formatPaymentStatus(payment.status)}
                                                </p>
                                                <p className="text-gray-700 dark:text-gray-300">
                                                    {t('booking.paidAt')}: {formatDateTime(payment.paidAt)}
                                                </p>
                                                <p className="font-semibold text-blue-600 dark:text-blue-400">
                                                    {formatPrice(payment.amount)}
                                                </p>
                                            </div>
                                        </div>
                                    ))}
                                </div>
                            )}
                        </div>

                        {/* Review */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="font-semibold text-gray-800 dark:text-gray-200 mb-3">
                                {t('booking.reviewTitle')}
                            </div>
                            {booking?.review ? (
                                <div className="space-y-2">
                                    <Rate disabled value={Number(booking.review.rating || 0)} />
                                    <p className="text-sm text-gray-600 dark:text-gray-300">
                                        {booking.review.comment || t('booking.noReviewComment')}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {t('booking.reviewUpdatedAt')}: {formatDateTime(booking.review.updatedAt)}
                                    </p>
                                </div>
                            ) : (
                                <p className="text-sm text-gray-500 dark:text-gray-400">{t('booking.noReviewYet')}</p>
                            )}
                        </div>
                    </div>

                    {/* Footer Actions */}
                    <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
                        <div className="flex gap-3">
                            <Button
                                onClick={onClose}
                                className="flex-1 h-11 rounded-xl"
                                size="large"
                            >
                                {t('booking.close')}
                            </Button>
                            <Button
                                type="primary"
                                icon={<CreditCardOutlined />}
                                onClick={handleGoToPayment}
                                disabled={!canPay}
                                className="flex-1 h-11 rounded-xl bg-blue-600 border-blue-600 hover:bg-blue-700"
                                size="large"
                            >
                                {t('booking.payNow')}
                            </Button>
                            <Button
                                type="primary"
                                icon={<EditOutlined />}
                                onClick={() => onUpdate?.(bookingId)}
                                disabled={!canModify}
                                className="flex-1 h-11 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-0"
                                size="large"
                            >
                                {t('booking.update')}
                            </Button>
                            <Button
                                danger
                                icon={<CloseOutlined />}
                                onClick={handleCancel}
                                disabled={!canModify}
                                loading={cancelBookingMutation.isPending}
                                className="h-11 rounded-xl"
                                size="large"
                            >
                                {t('booking.cancel')}
                            </Button>
                        </div>
                        {!canModify && (
                            <div className="mt-3 text-center text-sm text-gray-400">
                                {t('booking.cannotModify')}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Drawer>
    )
}

export default BookingDetailDrawer
