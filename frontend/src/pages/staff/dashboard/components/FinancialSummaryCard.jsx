import React from 'react'
import { Card, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { FaBalanceScale } from 'react-icons/fa'
import { formatVnd } from '../dashboardUtils'

const { Text } = Typography

const FinancialSummaryCard = ({ summary }) => {
    const { t, i18n } = useTranslation()

    const rows = [
        { label: t('admin.dashboard.financial.totalRevenue'), value: formatVnd(summary?.totalRevenue, i18n.language) },
        { label: t('admin.dashboard.financial.totalExpense'), value: formatVnd(summary?.totalExpense, i18n.language) },
        { label: t('admin.dashboard.financial.supplyCost'), value: formatVnd(summary?.totalSupplyCost, i18n.language) },
        {
            label: t('admin.dashboard.financial.netProfit'),
            value: formatVnd(summary?.netProfit, i18n.language),
            emphasize: true
        }
    ]

    return (
        <Card
            title={
                <span className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                    <FaBalanceScale className="text-lg text-emerald-500" aria-hidden />
                    {t('admin.dashboard.financial.title')}
                </span>
            }
            className="h-full border border-gray-200 shadow-sm dark:border-gray-700"
        >
            <div className="space-y-3">
                {rows.map((r) => (
                    <div
                        key={r.label}
                        className={[
                            'flex items-center justify-between gap-3 rounded-lg px-2 py-2',
                            r.emphasize
                                ? 'bg-emerald-50 dark:bg-emerald-950/40'
                                : 'bg-gray-50 dark:bg-gray-800/60'
                        ].join(' ')}
                    >
                        <Text className="text-sm text-gray-600 dark:text-gray-300">{r.label}</Text>
                        <Text
                            strong
                            className={[
                                'max-w-[60%] text-right text-base tabular-nums',
                                r.emphasize ? 'text-emerald-700 dark:text-emerald-300' : 'text-gray-900 dark:text-white'
                            ].join(' ')}
                        >
                            {r.value}
                        </Text>
                    </div>
                ))}
            </div>
        </Card>
    )
}

export default FinancialSummaryCard
