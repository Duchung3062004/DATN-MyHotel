import React from 'react'
import { Table, Space, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { DollarOutlined, HomeOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { DeleteButton, EditButton, ViewButton } from '@/components/button/ActionButton'

const formatPrice = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

const RoomTypeTable = ({ roomTypes, loading, onViewDetail, onEdit, onDelete, pagination, onPageChange }) => {
    const { t } = useTranslation()

    const columns = [
        {
            title: t('admin.roomTypes.table.name'),
            key: 'name',
            width: 280,
            render: (_, record) => (
                <div>
                    <div className="font-semibold text-gray-900 dark:text-white text-base">
                        {record.name}
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 line-clamp-2 mt-0.5">
                        {record.description}
                    </div>
                </div>
            )
        },
        {
            title: t('admin.roomTypes.table.price'),
            key: 'price',
            width: 180,
            sorter: (a, b) => parseFloat(a.pricePerNight) - parseFloat(b.pricePerNight),
            render: (_, record) => (
                <Tag
                    icon={<DollarOutlined />}
                    color="green"
                    className="text-sm font-semibold px-3 py-1"
                >
                    {formatPrice(record.pricePerNight)}
                </Tag>
            )
        },
        {
            title: t('admin.roomTypes.table.hotel'),
            key: 'hotel',
            width: 220,
            render: (_, record) => (
                <div className="flex items-center gap-2">
                    <div className="w-8 h-8 bg-blue-100 dark:bg-blue-900/30 rounded-lg flex items-center justify-center shrink-0">
                        <HomeOutlined className="text-blue-600 text-sm" />
                    </div>
                    <div className="min-w-0">
                        <div className="font-medium text-gray-800 dark:text-gray-200 truncate">
                            {record.hotel?.name || '—'}
                        </div>
                    </div>
                </div>
            ),
            filters: [],
        },
        {
            title: t('admin.roomTypes.table.createdAt'),
            key: 'createdAt',
            width: 130,
            render: (_, record) => (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {dayjs(record.createdAt).format('DD/MM/YYYY')}
                </span>
            )
        },
        {
            title: t('admin.roomTypes.table.actions'),
            key: 'actions',
            width: 120,
            fixed: 'right',
            render: (_, record) => (
                <Space>
                    <ViewButton
                        onClick={() => onViewDetail(record)}
                        title={t('admin.roomTypes.detail.title')}
                    />
                    <EditButton
                        onClick={() => onEdit(record)}
                        title={t('admin.roomTypes.detail.edit')}
                    />
                    <DeleteButton
                        title='admin.roomTypes.confirm.deleteTitle'
                        message='admin.roomTypes.confirm.deleteOk'
                        cancelText='admin.roomTypes.confirm.deleteCancel'
                        onClick={() => onDelete(record.id)}
                    />
                </Space>
            )
        }
    ]

    return (
        <Table
            columns={columns}
            dataSource={roomTypes}
            rowKey="id"
            loading={loading}
            scroll={{ x: 950 }}
            pagination={{
                current: pagination?.currentPage || 1,
                total: pagination?.totalItems || roomTypes.length,
                pageSize: pagination?.itemsPerPage || 10,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ['10', '20', '50'],
                onChange: onPageChange,
                showTotal: (total, range) =>
                    t('admin.roomTypes.pagination.total', { start: range[0], end: range[1], total })
            }}
        />
    )
}

export default RoomTypeTable
