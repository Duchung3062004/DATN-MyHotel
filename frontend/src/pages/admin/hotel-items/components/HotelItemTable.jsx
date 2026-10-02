import React from 'react'
import { Table, Space, Button, Tooltip, Popconfirm, Tag, Badge, Switch } from 'antd'
import { useTranslation } from 'react-i18next'
import { EyeOutlined, EditOutlined, DeleteOutlined, HomeOutlined, InboxOutlined, ToolOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const formatPrice = (value) => {
    if (value == null || value === '') return '—'
    const n = parseFloat(String(value).replace(/,/g, ''))
    if (Number.isNaN(n)) return '—'
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
}

const HotelItemTable = ({ items, loading, onViewDetail, onEdit, onDelete, pagination, onPageChange }) => {
    const { t } = useTranslation()

    const columns = [
        {
            title: t('admin.hotelItems.table.item'),
            key: 'item',
            width: 200,
            render: (_, record) => {
                const itemType = record?.supplyItem?.itemType
                let bgClass = ''
                let icon = null

                if (itemType === 'PRODUCT') {
                    bgClass = 'bg-purple-100 dark:bg-purple-900/30'
                    icon = <InboxOutlined className="text-purple-600" />
                } else if (itemType === 'SERVICE') {
                    bgClass = 'bg-cyan-100 dark:bg-cyan-900/30'
                    icon = <ToolOutlined className="text-cyan-600" />
                } else if (itemType === 'FEE') {
                    bgClass = 'bg-yellow-100 dark:bg-yellow-900/30'
                    icon = <HomeOutlined className="text-yellow-600" />
                } else {
                    bgClass = 'bg-gray-100 dark:bg-gray-700/40'
                    icon = null
                }

                return (
                    <div className="flex items-center gap-2.5">
                        <div className={[
                            'w-9 h-9 rounded-lg flex items-center justify-center shrink-0',
                            bgClass
                        ].join(' ')}>
                            {icon}
                        </div>
                        <div className="min-w-0">
                            <div className="font-semibold text-gray-900 dark:text-white">
                                {record?.supplyItem?.name || '—'}
                            </div>
                            <div className="text-xs text-gray-500 dark:text-gray-400">
                                {record?.supplyItem?.unit} · {record?.supplyItem?.category || '—'}
                            </div>
                        </div>
                    </div>
                )
            }
        },
        {
            title: t('admin.hotelItems.table.itemType'),
            key: 'itemType',
            width: 120,
            align: 'center',
            render: (_, record) => {
                const ty = record?.supplyItem?.itemType
                if (!ty) return '—'
                return (
                    <Tag
                        color={ty === 'PRODUCT' ? 'purple' : ty === 'SERVICE' ? 'cyan' : 'orange'}
                        className="font-medium"
                    >
                        {t(`admin.hotelItems.itemType.${ty}`)}
                    </Tag>
                )
            }
        },
        {
            title: t('admin.hotelItems.table.costPrice'),
            key: 'costPrice',
            width: 130,
            sorter: (a, b) => parseFloat(a.costPrice) - parseFloat(b.costPrice),
            render: (_, record) => (
                <span className="text-gray-600 dark:text-gray-400">
                    {formatPrice(record.costPrice)}
                </span>
            )
        },
        {
            title: t('admin.hotelItems.table.sellPrice'),
            key: 'sellPrice',
            width: 130,
            sorter: (a, b) => parseFloat(a.sellPrice) - parseFloat(b.sellPrice),
            render: (_, record) => (
                <span className="font-semibold text-green-600">
                    {formatPrice(record.sellPrice)}
                </span>
            )
        },
        {
            title: t('admin.hotelItems.table.hotel'),
            key: 'hotel',
            width: 180,
            render: (_, record) => (
                <div className="flex items-center gap-1.5">
                    <HomeOutlined className="text-indigo-500 text-xs" />
                    <span className="text-gray-800 dark:text-gray-200 truncate">
                        {record.hotel?.name || '—'}
                    </span>
                </div>
            )
        },
        {
            title: t('admin.hotelItems.table.status'),
            key: 'status',
            width: 130,
            align: 'center',
            render: (_, record) => (
                <Badge
                    status={record.isActive ? 'success' : 'default'}
                    text={
                        <Tag color={record.isActive ? 'success' : 'default'} className="font-medium">
                            {t(`admin.hotelItems.status.${record.isActive ? 'active' : 'inactive'}`)}
                        </Tag>
                    }
                />
            )
        },
        {
            title: t('admin.hotelItems.table.createdAt'),
            key: 'createdAt',
            width: 110,
            render: (_, record) => (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {dayjs(record.createdAt).format('DD/MM/YYYY')}
                </span>
            )
        },
        {
            title: t('admin.hotelItems.table.actions'),
            key: 'actions',
            width: 130,
            fixed: 'right',
            render: (_, record) => (
                <Space>
                    <Tooltip title={t('admin.hotelItems.detail.title')}>
                        <Button variant='solid' color='primary' icon={<EyeOutlined />} onClick={() => onViewDetail(record)} />
                    </Tooltip>
                    <Tooltip title={t('admin.hotelItems.detail.edit')}>
                        <Button variant='solid' color='orange' icon={<EditOutlined />} onClick={() => onEdit(record)} />
                    </Tooltip>
                    <Tooltip title={t('admin.hotelItems.confirm.deleteOk')}>
                        <Popconfirm
                            title={t('admin.hotelItems.confirm.deleteTitle')}
                            onConfirm={() => onDelete(record.id)}
                            okText={t('admin.hotelItems.confirm.deleteOk')}
                            cancelText={t('admin.hotelItems.confirm.deleteCancel')}
                        >
                            <Button variant='solid' color='danger' icon={<DeleteOutlined />} />
                        </Popconfirm>
                    </Tooltip>
                </Space>
            )
        }
    ]

    return (
        <Table
            columns={columns}
            dataSource={items}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1300 }}
            pagination={{
                current: pagination?.currentPage || 1,
                total: pagination?.totalItems || items.length,
                pageSize: pagination?.itemsPerPage || 10,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                onChange: onPageChange,
            }}
        />
    )
}

export default HotelItemTable
