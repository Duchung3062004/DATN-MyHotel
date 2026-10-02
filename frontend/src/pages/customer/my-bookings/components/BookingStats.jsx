import { useTranslation } from 'react-i18next'
import {
    CalendarOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    DollarOutlined
} from '@ant-design/icons'

const BookingStats = ({ bookings = [] }) => {
    const { t } = useTranslation()

    const stats = {
        total: bookings.length,
        pending: bookings.filter(b => b.status === 'PENDING').length,
        confirmed: bookings.filter(b => b.status === 'CONFIRMED').length,
        totalSpent: bookings
            .filter(b => b.status !== 'CANCELLED')
            .reduce((sum, b) => sum + Number(b.totalPrice || 0), 0)
    }

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(price)
    }

    const statItems = [
        {
            label: t('booking.stats.total'),
            value: stats.total,
            icon: <CalendarOutlined />,
            bgClass: 'bg-blue-50 dark:bg-blue-900/20',
            iconClass: 'text-blue-500',
            valueClass: 'text-blue-600 dark:text-blue-400'
        },
        {
            label: t('booking.stats.pending'),
            value: stats.pending,
            icon: <ClockCircleOutlined />,
            bgClass: 'bg-amber-50 dark:bg-amber-900/20',
            iconClass: 'text-amber-500',
            valueClass: 'text-amber-600 dark:text-amber-400'
        },
        {
            label: t('booking.stats.confirmed'),
            value: stats.confirmed,
            icon: <CheckCircleOutlined />,
            bgClass: 'bg-green-50 dark:bg-green-900/20',
            iconClass: 'text-green-500',
            valueClass: 'text-green-600 dark:text-green-400'
        },
        {
            label: t('booking.stats.totalSpent'),
            value: formatPrice(stats.totalSpent),
            icon: <DollarOutlined />,
            bgClass: 'bg-purple-50 dark:bg-purple-900/20',
            iconClass: 'text-purple-500',
            valueClass: 'text-purple-600 dark:text-purple-400',
            isPrice: true
        }
    ]

    return (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {statItems.map((item, index) => (
                <div
                    key={index}
                    className={`${item.bgClass} rounded-2xl p-4 transition-transform hover:scale-105`}
                >
                    <div className="flex items-center gap-3">
                        <div className={`text-2xl ${item.iconClass}`}>
                            {item.icon}
                        </div>
                        <div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                {item.label}
                            </div>
                            <div className={`text-xl font-bold ${item.valueClass}`}>
                                {item.value}
                            </div>
                        </div>
                    </div>
                </div>
            ))}
        </div>
    )
}

export default BookingStats
