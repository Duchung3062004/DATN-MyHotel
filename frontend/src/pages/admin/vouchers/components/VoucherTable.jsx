import React from 'react'
import { Table, Space, Button, Tooltip, Popconfirm, Badge, Tag, Progress, Switch } from 'antd'
import { useTranslation } from 'react-i18next'
import { EyeOutlined, EditOutlined, DeleteOutlined, PercentageOutlined, DollarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { DeleteButton, EditButton, ViewButton } from '@/components/button/ActionButton'

const VoucherTable = ({ vouchers, loading, onViewDetail, onEdit, onDelete, onToggleActive, pagination, onPageChange }) => {
    const { t } = useTranslation()

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price)
    }

    const getVoucherStatus = (voucher) => {
        const now = dayjs()
        if (!voucher.isActive) return { color: 'default', text: t('admin.vouchers.status.inactive') }
        if (dayjs(voucher.endAt).isBefore(now)) return { color: 'error', text: t('admin.vouchers.status.expired') }
        return { color: 'success', text: t('admin.vouchers.status.active') }
    }

    const getAppliesToTag = (appliesTo) => {
        const config = {
            TOTAL: { color: 'blue', text: t('admin.vouchers.appliesTo.total') },
            ROOM: { color: 'green', text: t('admin.vouchers.appliesTo.room') },
            EXTRA: { color: 'purple', text: t('admin.vouchers.appliesTo.extra') }
        }
        const c = config[appliesTo] || { color: 'default', text: appliesTo }
        return <Tag color={c.color}>{c.text}</Tag>
    }

    const columns = [
        {
            title: t('admin.vouchers.table.voucher'),
            key: 'voucher',
            width: 250,
            render: (_, record) => (
                <div className="flex items-center gap-3">
                    <div className={[
                        'w-12 h-12 rounded-xl flex items-center justify-center shrink-0',
                        record.discountType === 'PERCENT'
                            ? 'bg-purple-100 dark:bg-purple-900/30'
                            : 'bg-green-100 dark:bg-green-900/30'
                    ].join(' ')}>
                        {record.discountType === 'PERCENT'
                            ? <PercentageOutlined className="text-xl text-purple-600" />
                            : <DollarOutlined className="text-xl text-green-600" />
                        }
                    </div>
                    <div className="min-w-0">
                        <div className="font-semibold text-gray-900 dark:text-white truncate">
                            {record.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            <Tag color="geekblue" className="mr-0">{record.code}</Tag>
                        </div>
                        <div className="text-xs text-gray-400 dark:text-gray-500 truncate mt-0.5">
                            {record.description}
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: t('admin.vouchers.table.discount'),
            key: 'discount',
            width: 150,
            render: (_, record) => (
                <div>
                    <div className="font-bold text-lg text-red-500">
                        {record.discountType === 'PERCENT'
                            ? `${parseFloat(record.discountValue)}% ${t('admin.vouchers.off')}`
                            : formatPrice(record.discountValue)
                        }
                    </div>
                    {record.maxDiscount && record.discountType === 'PERCENT' && (
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                            {t('admin.vouchers.maxDiscountLabel')}: {formatPrice(record.maxDiscount)}
                        </div>
                    )}
                </div>
            )
        },
        {
            title: t('admin.vouchers.table.conditions'),
            key: 'conditions',
            width: 180,
            render: (_, record) => (
                <div className="space-y-1">
                    <div className="text-sm">
                        <span className="text-gray-500 dark:text-gray-400">{t('admin.vouchers.minOrderLabel')}: </span>
                        <span className="font-medium text-gray-900 dark:text-white">
                            {formatPrice(record.minOrderAmount)}
                        </span>
                    </div>
                    <div>{getAppliesToTag(record.appliesTo)}</div>
                    {record.perUserLimit && (
                        <div className="text-xs text-gray-400">
                            {record.perUserLimit} {t('admin.vouchers.uses')}/{t('admin.vouchers.perUser')}
                        </div>
                    )}
                </div>
            )
        },
        {
            title: t('admin.vouchers.table.validity'),
            key: 'validity',
            width: 150,
            render: (_, record) => {
                const start = dayjs(record.startAt)
                const end = dayjs(record.endAt)
                const now = dayjs()
                const totalDays = end.diff(start, 'day')
                const elapsed = Math.max(0, now.diff(start, 'day'))
                const percent = totalDays > 0 ? Math.min(100, Math.round((elapsed / totalDays) * 100)) : 100

                return (
                    <div>
                        <div className="text-sm text-gray-700 dark:text-gray-300">
                            {start.format('DD/MM/YY')} → {end.format('DD/MM/YY')}
                        </div>
                        <Progress
                            percent={percent}
                            size="small"
                            strokeColor={percent >= 100 ? '#f5222d' : percent >= 75 ? '#faad14' : '#52c41a'}
                            showInfo={false}
                            className="mt-1"
                        />
                        <div className="text-xs text-gray-400 mt-0.5">
                            {end.isAfter(now)
                                ? `${end.diff(now, 'day')}d left`
                                : t('admin.vouchers.status.expired')
                            }
                        </div>
                    </div>
                )
            }
        },
        {
            title: t('admin.vouchers.table.hotel'),
            key: 'hotel',
            width: 150,
            render: (_, record) => (
                record.hotel
                    ? <div className="text-sm font-medium text-gray-900 dark:text-white">{record.hotel.name}</div>
                    : <Tag color="cyan">{t('admin.vouchers.detail.allHotels')}</Tag>
            )
        },
        {
            title: t('admin.vouchers.table.usage'),
            key: 'usage',
            width: 100,
            align: 'center',
            render: (_, record) => {
                const used = record.usages?.length || 0
                const limit = record.usageLimit
                return (
                    <div>
                        <div className="text-sm font-semibold">
                            {used}{limit ? `/${limit}` : ''}
                        </div>
                        {limit ? (
                            <Progress
                                percent={Math.round((used / limit) * 100)}
                                size="small"
                                strokeColor={used >= limit ? '#f5222d' : '#52c41a'}
                                showInfo={false}
                            />
                        ) : (
                            <div className="text-xs text-gray-400">{t('admin.vouchers.detail.unlimited')}</div>
                        )}
                    </div>
                )
            }
        },
        {
            title: t('admin.vouchers.table.status'),
            key: 'status',
            width: 130,
            render: (_, record) => {
                const st = getVoucherStatus(record)
                return (
                    <div className="">
                        <Badge status={st.color} text={st.text} />
                        <Switch
                            size="small"
                            className="ml-2!"
                            checked={record.isActive}
                            onChange={(checked) => onToggleActive?.(record.id, checked)}
                        />
                    </div>
                )
            }
        },
        {
            title: t('admin.vouchers.table.actions'),
            key: 'actions',
            width: 120,
            fixed: 'right',
            render: (_, record) => (
                <Space>
                    <ViewButton onClick={() => onViewDetail(record)} />
                    <EditButton onClick={() => onEdit(record)} />
                    <DeleteButton
                        title='admin.vouchers.confirm.deleteTitle'
                        message='admin.vouchers.confirm.deleteOk'
                        cancelText='admin.vouchers.confirm.deleteCancel'
                        onClick={() => onDelete(record.id)}
                    />
                </Space>
            )
        }
    ]

    return (
        <Table
            columns={columns}
            dataSource={vouchers}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1500 }}
            pagination={{
                current: pagination?.currentPage || 1,
                total: pagination?.totalItems || vouchers.length,
                pageSize: pagination?.itemsPerPage || 10,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ['10', '20', '50'],
                onChange: onPageChange,
                showTotal: (total, range) =>
                    t('admin.vouchers.pagination.total', { start: range[0], end: range[1], total })
            }}
        />
    )
}

export default VoucherTable
