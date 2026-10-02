import React, { useMemo } from 'react'
import { Card, Table, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import 'dayjs/locale/en'
import 'dayjs/locale/vi'
import { FaConciergeBell } from 'react-icons/fa'
import { formatVnd } from '../dashboardUtils'

const RecentBookingsTable = ({ items }) => {
    const { t, i18n } = useTranslation()

    const locale = i18n.language?.startsWith('vi') ? 'vi' : 'en'

    const columns = useMemo(
        () => [
            {
                title: t('admin.dashboard.table.customer'),
                dataIndex: 'customerName',
                key: 'customerName',
                ellipsis: true
            },
            {
                title: t('admin.dashboard.table.roomType'),
                dataIndex: 'roomTypeName',
                key: 'roomTypeName',
                ellipsis: true,
                responsive: ['md']
            },
            {
                title: t('admin.dashboard.table.checkIn'),
                dataIndex: 'checkIn',
                key: 'checkIn',
                width: 120,
                render: (v) => (v ? dayjs(v).locale(locale).format('DD/MM/YYYY') : '—')
            },
            {
                title: t('admin.dashboard.table.checkOut'),
                dataIndex: 'checkOut',
                key: 'checkOut',
                width: 120,
                responsive: ['lg'],
                render: (v) => (v ? dayjs(v).locale(locale).format('DD/MM/YYYY') : '—')
            },
            {
                title: t('admin.dashboard.table.amount'),
                dataIndex: 'totalAmount',
                key: 'totalAmount',
                width: 130,
                align: 'right',
                render: (v) => formatVnd(v, i18n.language)
            },
            {
                title: t('admin.dashboard.table.status'),
                dataIndex: 'status',
                key: 'status',
                width: 120,
                render: (status) => (
                    <Tag color={statusTagColor(status)}>{t(`booking.status.${status}`)}</Tag>
                )
            }
        ],
        [t, i18n.language, locale]
    )

    return (
        <Card
            title={
                <span className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                    <FaConciergeBell className="text-lg text-sky-500" aria-hidden />
                    {t('admin.dashboard.recentBookings.title')}
                </span>
            }
            className="border border-gray-200 shadow-sm dark:border-gray-700"
        >
            <Table
                size="small"
                rowKey="bookingId"
                columns={columns}
                dataSource={items ?? []}
                pagination={false}
                scroll={{ x: 900 }}
                locale={{ emptyText: t('admin.dashboard.recentBookings.empty') }}
            />
        </Card>
    )
}

const statusTagColor = (status) => {
    switch (status) {
        case 'PENDING':
            return 'gold'
        case 'CONFIRMED':
            return 'green'
        case 'CHECKED_IN':
            return 'blue'
        case 'CHECKED_OUT':
            return 'purple'
        case 'CANCELLED':
            return 'red'
        default:
            return 'default'
    }
}

export default RecentBookingsTable
