import React from 'react'
import { Card, Progress, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { FaHotel } from 'react-icons/fa'

const { Text } = Typography

const RoomOccupancyCard = ({ rooms }) => {
    const { t } = useTranslation()
    const rate = Math.min(100, Math.max(0, Number(rooms?.occupancyRate) || 0))

    return (
        <Card
            title={
                <span className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                    <FaHotel className="text-lg text-amber-500" aria-hidden />
                    {t('admin.dashboard.rooms.title')}
                </span>
            }
            className="h-full border border-gray-200 shadow-sm dark:border-gray-700"
        >
            <div className="flex flex-col items-center gap-4">
                <Progress
                    type="dashboard"
                    percent={rate}
                    strokeColor={{
                        '0%': '#fbbf24',
                        '100%': '#22c55e'
                    }}
                    size={140}
                    format={(p) => (
                        <div className="text-center">
                            <div className="text-xl font-bold text-gray-900 dark:text-white">{p}%</div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                {t('admin.dashboard.stats.occupancyRate')}
                            </div>
                        </div>
                    )}
                />
                <div className="w-full space-y-2 border-t border-gray-100 pt-3 dark:border-gray-700">
                    <RowLine label={t('admin.dashboard.rooms.total')} value={rooms?.total ?? 0} dot="bg-slate-400" />
                    <RowLine label={t('admin.dashboard.rooms.available')} value={rooms?.available ?? 0} dot="bg-sky-500" />
                    <RowLine label={t('admin.dashboard.rooms.occupied')} value={rooms?.occupied ?? 0} dot="bg-emerald-500" />
                    <RowLine
                        label={t('admin.dashboard.rooms.maintenance')}
                        value={rooms?.maintenance ?? 0}
                        dot="bg-orange-500"
                    />
                </div>
            </div>
        </Card>
    )
}

const RowLine = ({ label, value, dot }) => (
    <div className="flex items-center justify-between gap-2">
        <div className="flex min-w-0 items-center gap-2">
            <span className={`h-2 w-2 shrink-0 rounded-full ${dot}`} />
            <Text className="truncate text-sm text-gray-600 dark:text-gray-300">{label}</Text>
        </div>
        <Text strong className="tabular-nums text-gray-900 dark:text-white">
            {value}
        </Text>
    </div>
)

export default RoomOccupancyCard
