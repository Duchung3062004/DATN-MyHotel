import React from 'react'
import { Card, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { FaClipboardList } from 'react-icons/fa'

const { Text } = Typography

const BookingPipelineCard = ({ bookings }) => {
    const { t } = useTranslation()

    const rows = [
        { key: 'pending', label: t('admin.dashboard.bookings.pending'), value: bookings?.pending ?? 0, dot: 'bg-amber-500' },
        { key: 'confirmed', label: t('admin.dashboard.bookings.confirmed'), value: bookings?.confirmed ?? 0, dot: 'bg-emerald-500' },
        { key: 'checkedIn', label: t('admin.dashboard.bookings.checkedIn'), value: bookings?.checkedIn ?? 0, dot: 'bg-sky-500' },
        { key: 'checkedOut', label: t('admin.dashboard.bookings.checkedOut'), value: bookings?.checkedOut ?? 0, dot: 'bg-violet-500' },
        { key: 'cancelled', label: t('admin.dashboard.bookings.cancelled'), value: bookings?.cancelled ?? 0, dot: 'bg-rose-500' }
    ]

    return (
        <Card
            title={
                <span className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                    <FaClipboardList className="text-lg text-violet-500" aria-hidden />
                    {t('admin.dashboard.bookings.title')}
                </span>
            }
            className="h-full border border-gray-200 shadow-sm dark:border-gray-700"
        >
            <div className="mb-3 flex items-baseline justify-between gap-2 border-b border-gray-100 pb-3 dark:border-gray-700">
                <Text type="secondary" className="text-sm">
                    {t('admin.dashboard.stats.bookingsTotal')}
                </Text>
                <Text strong className="text-xl tabular-nums text-gray-900 dark:text-white">
                    {bookings?.total ?? 0}
                </Text>
            </div>
            <div className="space-y-2">
                {rows.map((r) => (
                    <div key={r.key} className="flex items-center justify-between gap-2">
                        <div className="flex min-w-0 items-center gap-2">
                            <span className={`h-2 w-2 shrink-0 rounded-full ${r.dot}`} />
                            <Text className="truncate text-sm text-gray-600 dark:text-gray-300">{r.label}</Text>
                        </div>
                        <Text strong className="tabular-nums text-gray-900 dark:text-white">
                            {r.value}
                        </Text>
                    </div>
                ))}
            </div>
        </Card>
    )
}

export default BookingPipelineCard
