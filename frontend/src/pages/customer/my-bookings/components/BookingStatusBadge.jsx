import { useTranslation } from 'react-i18next'
import { ClockCircleOutlined, CheckCircleOutlined, CloseCircleOutlined, ExclamationCircleOutlined } from '@ant-design/icons'

const statusConfig = {
    PENDING: {
        color: 'warning',
        icon: <ClockCircleOutlined />,
        bgClass: 'bg-amber-50 dark:bg-amber-900/20',
        textClass: 'text-amber-600 dark:text-amber-400',
        borderClass: 'border-amber-200 dark:border-amber-700'
    },
    CONFIRMED: {
        color: 'success',
        icon: <CheckCircleOutlined />,
        bgClass: 'bg-green-50 dark:bg-green-900/20',
        textClass: 'text-green-600 dark:text-green-400',
        borderClass: 'border-green-200 dark:border-green-700'
    },
    CHECKED_IN: {
        color: 'processing',
        icon: <ExclamationCircleOutlined />,
        bgClass: 'bg-cyan-50 dark:bg-cyan-900/20',
        textClass: 'text-cyan-600 dark:text-cyan-400',
        borderClass: 'border-cyan-200 dark:border-cyan-700'
    },
    CHECKED_OUT: {
        color: 'blue',
        icon: <CheckCircleOutlined />,
        bgClass: 'bg-blue-50 dark:bg-blue-900/20',
        textClass: 'text-blue-600 dark:text-blue-400',
        borderClass: 'border-blue-200 dark:border-blue-700'
    },
    CANCELLED: {
        color: 'error',
        icon: <CloseCircleOutlined />,
        bgClass: 'bg-red-50 dark:bg-red-900/20',
        textClass: 'text-red-600 dark:text-red-400',
        borderClass: 'border-red-200 dark:border-red-700'
    }
}

const BookingStatusBadge = ({ status, size = 'default' }) => {
    const { t } = useTranslation()
    const config = statusConfig[status] || statusConfig.PENDING

    const sizeClasses = {
        small: 'text-xs px-2 py-0.5',
        default: 'text-sm px-3 py-1',
        large: 'text-base px-4 py-1.5'
    }

    return (
        <span
            className={`
                inline-flex items-center gap-1.5 rounded-full font-medium border
                ${config.bgClass} ${config.textClass} ${config.borderClass}
                ${sizeClasses[size]}
            `}
        >
            {config.icon}
            <span>{t(`booking.status.${status?.toUpperCase()}`)}</span>
        </span>
    )
}

export default BookingStatusBadge
