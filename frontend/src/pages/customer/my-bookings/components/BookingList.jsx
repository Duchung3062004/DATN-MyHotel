import { useTranslation } from 'react-i18next'
import { Empty, Spin } from 'antd'
import { LoadingOutlined } from '@ant-design/icons'
import BookingCard from './BookingCard'

const BookingList = ({ bookings, isLoading, onCancel, onView, onReview }) => {
    const { t } = useTranslation()

    if (isLoading) {
        return (
            <div className="flex items-center justify-center py-20">
                <Spin
                    indicator={<LoadingOutlined style={{ fontSize: 48 }} spin />}
                    tip={t('common.loading')}
                />
            </div>
        )
    }

    if (!bookings || bookings.length === 0) {
        return (
            <div className="py-20">
                <Empty
                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                    description={
                        <span className="text-gray-500 dark:text-gray-400">
                            {t('customer.myBookings.empty')}
                        </span>
                    }
                />
            </div>
        )
    }

    return (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {bookings.map((booking) => (
                <BookingCard
                    key={booking.id}
                    booking={booking}
                    onCancel={onCancel}
                    onView={onView}
                    onReview={onReview}
                />
            ))}
        </div>
    )
}

export default BookingList
