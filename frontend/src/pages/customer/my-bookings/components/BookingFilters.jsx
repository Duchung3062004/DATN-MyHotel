import { useTranslation } from 'react-i18next'
import { Segmented } from 'antd'
import {
    AppstoreOutlined,
    ClockCircleOutlined,
    CheckCircleOutlined,
    CloseCircleOutlined
} from '@ant-design/icons'

const BookingFilters = ({ activeFilter, onFilterChange, counts = {} }) => {
    const { t } = useTranslation()

    const filterOptions = [
        {
            label: (
                <div className="flex items-center gap-2 px-1">
                    <AppstoreOutlined />
                    <span>{t('booking.filter.all')}</span>
                    {counts.all > 0 && (
                        <span className="bg-gray-200 dark:bg-gray-600 text-gray-600 dark:text-gray-300 text-xs px-1.5 py-0.5 rounded-full">
                            {counts.all}
                        </span>
                    )}
                </div>
            ),
            value: 'ALL'
        },
        {
            label: (
                <div className="flex items-center gap-2 px-1">
                    <ClockCircleOutlined className="text-amber-500" />
                    <span>{t('booking.filter.pending')}</span>
                    {counts.pending > 0 && (
                        <span className="bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 text-xs px-1.5 py-0.5 rounded-full">
                            {counts.pending}
                        </span>
                    )}
                </div>
            ),
            value: 'PENDING'
        },
        {
            label: (
                <div className="flex items-center gap-2 px-1">
                    <CheckCircleOutlined className="text-green-500" />
                    <span>{t('booking.filter.confirmed')}</span>
                    {counts.confirmed > 0 && (
                        <span className="bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 text-xs px-1.5 py-0.5 rounded-full">
                            {counts.confirmed}
                        </span>
                    )}
                </div>
            ),
            value: 'CONFIRMED'
        },
        {
            label: (
                <div className="flex items-center gap-2 px-1">
                    <CloseCircleOutlined className="text-red-500" />
                    <span>{t('booking.filter.cancelled')}</span>
                    {counts.cancelled > 0 && (
                        <span className="bg-red-100 dark:bg-red-900/30 text-red-600 dark:text-red-400 text-xs px-1.5 py-0.5 rounded-full">
                            {counts.cancelled}
                        </span>
                    )}
                </div>
            ),
            value: 'CANCELLED'
        }
    ]

    return (
        <div className="overflow-x-auto pb-2">
            <Segmented
                options={filterOptions}
                value={activeFilter}
                onChange={onFilterChange}
                className="bg-gray-100 dark:bg-gray-800"
                size="large"
            />
        </div>
    )
}

export default BookingFilters
