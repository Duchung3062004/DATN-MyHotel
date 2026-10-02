import { useTranslation } from 'react-i18next'
import { Button, Tooltip } from 'antd'
import { CalendarOutlined, EnvironmentOutlined, HomeOutlined, EyeOutlined, CloseOutlined, StarOutlined } from '@ant-design/icons'
import { FaBed, FaUserFriends } from 'react-icons/fa'
import { MdOutlineBalcony, MdHotel } from 'react-icons/md'
import dayjs from 'dayjs'
import BookingStatusBadge from './BookingStatusBadge'

const BookingCard = ({ booking, onCancel, onView, onReview }) => {
    const { t } = useTranslation()

    const { id, bookingDate, checkinDate, checkoutDate, status, rentalDay, totalPrice, room } = booking

    const hotel = room?.hotel
    const roomType = room?.type

    const formatPrice = (price) => {
        const num = Number(price)
        if (!Number.isFinite(num)) return '--'
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(num)
    }

    const formatDate = (date) => {
        return dayjs(date).format('DD/MM/YYYY')
    }

    const formatDateTime = (date) => {
        return dayjs(date).format('DD/MM/YYYY HH:mm')
    }

    const canCancel = status === 'PENDING'
    const canReview = status === 'CHECKED_OUT'

    return (
        <div className="group bg-white dark:bg-gray-800 rounded-2xl shadow-sm hover:shadow-xl transition-all duration-300 overflow-hidden border border-gray-100 dark:border-gray-700">
            {/* Header with Hotel Banner */}
            <div className="relative h-40 overflow-hidden">
                <img
                    src={hotel?.bannerURL || '/placeholder-hotel.jpg'}
                    alt={hotel?.name}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                />
                <div className="absolute inset-0 bg-linear-to-t from-black/70 via-black/20 to-transparent" />

                {/* Status Badge */}
                <div className="absolute top-3 right-3">
                    <BookingStatusBadge status={status} />
                </div>

                {/* Hotel Info Overlay */}
                <div className="absolute bottom-0 left-0 right-0 p-4 text-white">
                    <div className="flex items-center gap-2 mb-1">
                        <MdHotel className="text-lg" />
                        <h3 className="font-bold text-lg truncate">{hotel?.name}</h3>
                    </div>
                    <div className="flex items-center gap-1 text-sm text-gray-200">
                        <EnvironmentOutlined />
                        <span className="truncate">{hotel?.address}</span>
                    </div>
                </div>
            </div>

            {/* Content */}
            <div className="p-4 space-y-4">
                {/* Room Info */}
                <div className="flex items-start justify-between">
                    <div>
                        <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400 text-sm mb-1">
                            <HomeOutlined />
                            <span>{t('booking.roomInfo')}</span>
                        </div>
                        <h4 className="font-semibold text-gray-900 dark:text-white">
                            {roomType?.name} - {t('booking.roomNumber', { number: room?.number })}
                        </h4>
                    </div>
                    <div className="text-right">
                        <div className="text-sm text-gray-500 dark:text-gray-400">{t('booking.floor')}</div>
                        <div className="font-semibold text-gray-900 dark:text-white">{room?.floor}</div>
                    </div>
                </div>

                {/* Room Features */}
                <div className="flex items-center gap-4 py-2 px-3 bg-gray-50 dark:bg-gray-700/50 rounded-xl">
                    <Tooltip title={t('unit.features.bedSingle')}>
                        <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                            <FaBed className="text-blue-500" />
                            <span className="text-sm">{room?.bedSingle || 0}</span>
                        </div>
                    </Tooltip>
                    <Tooltip title={t('unit.features.bedDouble')}>
                        <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                            <FaBed className="text-indigo-500" />
                            <span className="text-sm">{room?.bedDouble || 0}</span>
                        </div>
                    </Tooltip>
                    <Tooltip title={t('unit.features.capacity')}>
                        <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                            <FaUserFriends className="text-green-500" />
                            <span className="text-sm">{room?.capacity || 0}</span>
                        </div>
                    </Tooltip>
                    {room?.hasBalcony && (
                        <Tooltip title={t('unit.features.balcony')}>
                            <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-300">
                                <MdOutlineBalcony className="text-orange-500" />
                                <span className="text-sm">✓</span>
                            </div>
                        </Tooltip>
                    )}
                </div>

                {/* Date Info */}
                <div className="grid grid-cols-2 gap-3">
                    <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-3">
                        <div className="flex items-center gap-1.5 text-blue-600 dark:text-blue-400 text-xs mb-1">
                            <CalendarOutlined />
                            <span>{t('booking.checkIn')}</span>
                        </div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                            {formatDate(checkinDate)}
                        </div>
                    </div>
                    <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-xl p-3">
                        <div className="flex items-center gap-1.5 text-indigo-600 dark:text-indigo-400 text-xs mb-1">
                            <CalendarOutlined />
                            <span>{t('booking.checkOut')}</span>
                        </div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                            {formatDate(checkoutDate)}
                        </div>
                    </div>
                </div>

                {/* Nights & Price */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100 dark:border-gray-700">
                    <div>
                        <span className="text-sm text-gray-500 dark:text-gray-400">
                            {t('booking.nights', { count: Number(rentalDay) })}
                        </span>
                    </div>
                    <div className="text-right">
                        <div className="text-sm text-gray-500 dark:text-gray-400">{t('booking.totalPrice')}</div>
                        <div className="text-xl font-bold text-blue-600 dark:text-blue-400">
                            {formatPrice(totalPrice)}
                        </div>
                    </div>
                </div>

                {/* Booking Date */}
                <div className="text-xs text-gray-400 dark:text-gray-500">
                    {t('booking.bookedOn')}: {formatDateTime(bookingDate)}
                </div>

                {/* Actions */}
                <div className="flex gap-2 pt-2">
                    <Button
                        type="primary"
                        icon={<EyeOutlined />}
                        onClick={() => onView?.(id)}
                        className="flex-1 h-10 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-0"
                    >
                        {t('booking.viewDetails')}
                    </Button>
                    {canCancel && (
                        <Button
                            danger
                            icon={<CloseOutlined />}
                            onClick={() => onCancel?.(id)}
                            className="h-10 rounded-xl"
                        >
                            {t('booking.cancel')}
                        </Button>
                    )}
                    {canReview && (
                        <Button
                            icon={<StarOutlined />}
                            onClick={() => onReview?.(booking)}
                            className="h-10 rounded-xl"
                        >
                            {t('customer.myBookings.reviewAction')}
                        </Button>
                    )}
                </div>
            </div>
        </div>
    )
}

export default BookingCard
