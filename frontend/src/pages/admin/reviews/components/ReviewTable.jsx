import React from 'react'
import { Table, Space, Rate } from 'antd'
import { useTranslation } from 'react-i18next'
import { HomeOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { ViewButton } from '@/components/button/ActionButton'

const ReviewTable = ({ reviews, loading, onViewDetail, pagination, onPageChange }) => {
    const { t } = useTranslation()

    const columns = [
        {
            title: t('admin.reviews.table.reviewer'),
            key: 'reviewer',
            width: 180,
            render: (_, record) => (
                <div className="flex items-center gap-2.5">
                    <div className="min-w-0">
                        <div className="font-semibold text-gray-900 dark:text-white truncate">
                            {record.user?.fullName || '—'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 truncate">
                            {record.user?.email || '—'}
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: t('admin.reviews.table.rating'),
            key: 'rating',
            width: 180,
            sorter: (a, b) => a.rating - b.rating,
            render: (_, record) => (
                <Rate disabled value={record.rating} className="text-sm" />
            )
        },
        {
            title: t('admin.reviews.table.comment'),
            key: 'comment',
            width: 260,
            render: (_, record) => (
                <div className="text-gray-700 dark:text-gray-300 line-clamp-2">
                    {record.comment || '—'}
                </div>
            )
        },
        {
            title: t('admin.reviews.table.hotel'),
            key: 'hotel',
            width: 200,
            render: (_, record) => {
                const hotel = record.booking?.room?.hotel
                const room = record.booking?.room
                return (
                    <div>
                        <div className="flex items-center gap-1.5">
                            <HomeOutlined className="text-indigo-500 text-xs" />
                            <span className="font-medium text-gray-800 dark:text-gray-200 truncate">
                                {hotel?.name || '—'}
                            </span>
                        </div>
                        {room && (
                            <div className="text-xs text-gray-500 dark:text-gray-400 mt-0.5">
                                #{room.number} — {room.type?.name}
                            </div>
                        )}
                    </div>
                )
            }
        },
        {
            title: t('admin.reviews.table.bookingDate'),
            key: 'stayPeriod',
            width: 170,
            render: (_, record) => {
                const booking = record.booking
                if (!booking) return '—'
                return (
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                        <div>{dayjs(booking?.checkinDate).format('DD/MM/YYYY')}</div>
                        <div className="text-xs text-gray-400">→ {dayjs(booking?.checkoutDate).format('DD/MM/YYYY')}</div>
                    </div>
                )
            }
        },
        {
            title: t('admin.reviews.table.createdAt'),
            key: 'createdAt',
            width: 160,
            sorter: (a, b) => dayjs(a.createdAt).unix() - dayjs(b.createdAt).unix(),
            render: (_, record) => (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {dayjs(record.createdAt).format('DD/MM/YYYY')}
                </span>
            )
        },
        {
            title: t('admin.reviews.table.actions'),
            key: 'actions',
            width: 80,
            fixed: 'right',
            align: 'center',
            render: (_, record) => (
                <Space>
                    <ViewButton onClick={() => onViewDetail(record)} />
                </Space>
            )
        }
    ]

    return (
        <Table
            columns={columns}
            dataSource={reviews}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1400 }}
            pagination={{
                current: pagination?.currentPage || 1,
                total: pagination?.totalItems || reviews.length,
                pageSize: pagination?.itemsPerPage || 10,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ['10', '20', '50'],
                onChange: onPageChange,
                showTotal: (total, range) =>
                    t('admin.reviews.pagination.total', { start: range[0], end: range[1], total })
            }}
        />
    )
}

export default ReviewTable
