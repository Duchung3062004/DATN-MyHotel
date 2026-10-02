import React from 'react'
import { Card, Col, Row, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    FaChartLine,
    FaCalendarDay,
    FaDoorOpen,
    FaUsers,
    FaUserTie,
    FaCoins
} from 'react-icons/fa'
import { formatVnd } from '../dashboardUtils'

const { Text } = Typography

const StatCard = ({ title, value, sub, icon, accentClass, iconWrapClass }) => (
    <Card
        className={[
            'h-full border border-gray-200 shadow-sm transition-shadow dark:border-gray-700',
            'hover:shadow-md'
        ].join(' ')}
        styles={{ body: { padding: '20px 20px' } }}
    >
        <div className="flex items-start justify-between gap-3">
            <div className="min-w-0 flex-1">
                <Text className="text-xs font-medium uppercase tracking-wide text-gray-500 dark:text-gray-400">
                    {title}
                </Text>
                <div className={`mt-2 text-2xl font-bold tabular-nums sm:text-3xl ${accentClass}`}>{value}</div>
                {sub ? (
                    <Text className="mt-1 block text-xs text-gray-500 dark:text-gray-400" type="secondary">
                        {sub}
                    </Text>
                ) : null}
            </div>
            <div
                className={[
                    'flex h-12 w-12 shrink-0 items-center justify-center rounded-xl text-xl',
                    iconWrapClass
                ].join(' ')}
            >
                {React.createElement(icon, { 'aria-hidden': true })}
            </div>
        </div>
    </Card>
)

const DashboardStatCards = ({ overview }) => {
    const { t, i18n } = useTranslation()
    const rev = overview?.revenue
    const bk = overview?.bookings
    const rooms = overview?.rooms
    const customers = overview?.customers
    const staff = overview?.staff

    const growth = rev?.growthPercent ?? 0
    const growthLabel = `${growth >= 0 ? '+' : ''}${growth}%`

    const cards = [
        {
            title: t('admin.dashboard.stats.revenueMonth'),
            value: formatVnd(rev?.thisMonth, i18n.language),
            sub: `${t('admin.dashboard.stats.revenueYear')}: ${formatVnd(rev?.thisYear, i18n.language)}`,
            icon: FaCoins,
            accentClass: 'text-emerald-600 dark:text-emerald-400',
            iconWrapClass: 'bg-emerald-100 text-emerald-600 dark:bg-emerald-900/40 dark:text-emerald-300'
        },
        {
            title: t('admin.dashboard.stats.revenueToday'),
            value: formatVnd(rev?.today, i18n.language),
            sub: `${t('admin.dashboard.stats.growth')}: ${growthLabel}`,
            icon: FaCalendarDay,
            accentClass: 'text-sky-600 dark:text-sky-400',
            iconWrapClass: 'bg-sky-100 text-sky-600 dark:bg-sky-900/40 dark:text-sky-300'
        },
        {
            title: t('admin.dashboard.stats.bookingsTotal'),
            value: (bk?.total ?? 0).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US'),
            sub: `${t('admin.dashboard.stats.bookingsToday')}: ${bk?.today ?? 0}`,
            icon: FaChartLine,
            accentClass: 'text-violet-600 dark:text-violet-400',
            iconWrapClass: 'bg-violet-100 text-violet-600 dark:bg-violet-900/40 dark:text-violet-300'
        },
        {
            title: t('admin.dashboard.stats.occupancyRate'),
            value: `${rooms?.occupancyRate ?? 0}%`,
            sub: `${t('admin.dashboard.rooms.available')}: ${rooms?.available ?? 0} · ${t('admin.dashboard.rooms.occupied')}: ${rooms?.occupied ?? 0}`,
            icon: FaDoorOpen,
            accentClass: 'text-amber-600 dark:text-amber-400',
            iconWrapClass: 'bg-amber-100 text-amber-600 dark:bg-amber-900/40 dark:text-amber-300'
        },
        {
            title: t('admin.dashboard.stats.customersTotal'),
            value: (customers?.total ?? 0).toLocaleString(i18n.language === 'vi' ? 'vi-VN' : 'en-US'),
            sub: `${t('admin.dashboard.stats.newCustomersMonth')}: ${customers?.newThisMonth ?? 0}`,
            icon: FaUsers,
            accentClass: 'text-blue-600 dark:text-blue-400',
            iconWrapClass: 'bg-blue-100 text-blue-600 dark:bg-blue-900/40 dark:text-blue-300'
        },
        {
            title: t('admin.dashboard.stats.staffActive'),
            value: `${staff?.active ?? 0} / ${staff?.total ?? 0}`,
            sub: `${t('common.total')}: ${staff?.total ?? 0}`,
            icon: FaUserTie,
            accentClass: 'text-rose-600 dark:text-rose-400',
            iconWrapClass: 'bg-rose-100 text-rose-600 dark:bg-rose-900/40 dark:text-rose-300'
        }
    ]

    return (
        <Row gutter={[16, 16]}>
            {cards.map((c, idx) => (
                <Col xs={24} sm={12} lg={8} xl={4} key={idx}>
                    <StatCard
                        title={c.title}
                        value={c.value}
                        sub={c.sub}
                        icon={c.icon}
                        accentClass={c.accentClass}
                        iconWrapClass={c.iconWrapClass}
                    />
                </Col>
            ))}
        </Row>
    )
}

export default DashboardStatCards
