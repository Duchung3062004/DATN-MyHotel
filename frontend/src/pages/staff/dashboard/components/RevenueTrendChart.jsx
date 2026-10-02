import React from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { FaChartArea } from 'react-icons/fa'
import {
    CartesianGrid,
    ComposedChart,
    Legend,
    Line,
    ResponsiveContainer,
    Tooltip,
    XAxis,
    YAxis
} from 'recharts'
import { buildRevenueChartRows, formatVnd } from '../dashboardUtils'

const RevenueTrendChart = ({ chartData }) => {
    const { t, i18n } = useTranslation()
    const rows = buildRevenueChartRows(chartData)

    return (
        <Card
            title={
                <span className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                    <FaChartArea className="text-lg text-sky-500" aria-hidden />
                    {t('admin.dashboard.charts.revenueTrend')}
                </span>
            }
            className="h-full border border-gray-200 shadow-sm dark:border-gray-700"
        >
            <div className="h-[320px] w-full min-w-0">
                {rows.length === 0 ? (
                    <div className="flex h-full items-center justify-center text-gray-500 dark:text-gray-400">
                        —
                    </div>
                ) : (
                    <ResponsiveContainer width="100%" height="100%">
                        <ComposedChart data={rows} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                            <CartesianGrid strokeDasharray="3 3" className="stroke-gray-200 dark:stroke-gray-700" />
                            <XAxis dataKey="label" tick={{ fontSize: 11 }} className="fill-gray-600 dark:fill-gray-400" />
                            <YAxis
                                yAxisId="left"
                                tick={{ fontSize: 11 }}
                                className="fill-gray-600 dark:fill-gray-400"
                                tickFormatter={(v) =>
                                    v >= 1_000_000 ? `${(v / 1_000_000).toFixed(1)}M` : `${Math.round(v / 1000)}k`
                                }
                            />
                            <YAxis
                                yAxisId="right"
                                orientation="right"
                                tick={{ fontSize: 11 }}
                                className="fill-gray-600 dark:fill-gray-400"
                            />
                            <Tooltip
                                contentStyle={{
                                    borderRadius: 8,
                                    border: '1px solid rgb(229 231 235)',
                                    background: 'rgba(255,255,255,0.96)'
                                }}
                                labelStyle={{ fontWeight: 600 }}
                                formatter={(value, name) => {
                                    if (name === t('admin.dashboard.charts.revenueAxis')) {
                                        return [formatVnd(value, i18n.language), name]
                                    }
                                    return [value, name]
                                }}
                            />
                            <Legend />
                            <Line
                                yAxisId="left"
                                type="monotone"
                                dataKey="revenue"
                                name={t('admin.dashboard.charts.revenueAxis')}
                                stroke="#0ea5e9"
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 4 }}
                            />
                            <Line
                                yAxisId="right"
                                type="monotone"
                                dataKey="bookingCount"
                                name={t('admin.dashboard.charts.bookingsAxis')}
                                stroke="#a855f7"
                                strokeWidth={2}
                                dot={false}
                                activeDot={{ r: 4 }}
                            />
                        </ComposedChart>
                    </ResponsiveContainer>
                )}
            </div>
        </Card>
    )
}

export default RevenueTrendChart
