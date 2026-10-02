import React, { useMemo } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { FaChartPie } from 'react-icons/fa'
import { Cell, Legend, Pie, PieChart, ResponsiveContainer, Tooltip } from 'recharts'

const STATUS_COLORS = {
    PENDING: '#f59e0b',
    CONFIRMED: '#22c55e',
    CHECKED_IN: '#3b82f6',
    CHECKED_OUT: '#8b5cf6',
    CANCELLED: '#ef4444'
}

const BookingStatusPieChart = ({ chartData }) => {
    const { t } = useTranslation()

    const rows = useMemo(() => {
        const labels = chartData?.labels ?? []
        const values = chartData?.data ?? []
        return labels.map((key, i) => ({
            key,
            name: t(`booking.status.${key}`),
            value: values[i] ?? 0
        }))
    }, [chartData, t])

    return (
        <Card
            title={
                <span className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                    <FaChartPie className="text-lg text-violet-500" aria-hidden />
                    {t('admin.dashboard.charts.bookingStatus')}
                </span>
            }
            className="h-full border border-gray-200 shadow-sm dark:border-gray-700"
        >
            <div className="h-[320px] w-full min-w-0">
                {rows.length === 0 || rows.every((r) => r.value === 0) ? (
                    <div className="flex h-full items-center justify-center text-gray-500 dark:text-gray-400">
                        —
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                            <Pie
                                data={rows}
                                dataKey="value"
                                nameKey="name"
                                cx="50%"
                                cy="50%"
                                innerRadius={56}
                                outerRadius={88}
                                paddingAngle={2}
                            >
                                {rows.map((entry) => (
                                    <Cell
                                        key={entry.key}
                                        fill={STATUS_COLORS[entry.key] ?? '#94a3b8'}
                                    />
                                ))}
                            </Pie>
                            <Tooltip
                                formatter={(value, _n, p) => [value, p?.payload?.name]}
                                contentStyle={{
                                    borderRadius: 8,
                                    border: '1px solid rgb(229 231 235)',
                                    background: 'rgba(255,255,255,0.96)'
                                }}
                            />
                            <Legend />
                        </PieChart>
                    </ResponsiveContainer>
                )}
            </div>
        </Card>
    )
}

export default BookingStatusPieChart
