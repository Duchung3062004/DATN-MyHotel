import React from 'react'
import { Table, Space, Button, Tooltip, Popconfirm, Badge, Tag, Image, Avatar } from 'antd'
import { useTranslation } from 'react-i18next'
import { EyeOutlined, EditOutlined, DeleteOutlined, UserOutlined, PictureOutlined, LinkOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { DeleteButton, EditButton, ViewButton } from '@/components/button/ActionButton'

const RoomTable = ({ rooms, loading, onViewDetail, onEdit, onDelete, pagination, onPageChange }) => {
    const { t } = useTranslation()

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price)
    }

    const getMainImage = (record) => {
        const images = record?.images || []
        const mainImg = images.find(img => img.isMain) || images[0]
        return mainImg?.imageURL || null
    }

    const columns = [
        {
            title: t('admin.rooms.table.room'),
            key: 'room',
            width: 220,
            render: (_, record) => {
                const imgUrl = getMainImage(record)
                return (
                    <div className="flex items-center gap-3">
                        {imgUrl ? (
                            <Image
                                src={imgUrl}
                                alt={`Room ${record.number}`}
                                width={56}
                                height={56}
                                className="rounded-lg object-cover"
                                preview={false}
                            />
                        ) : (
                            <Avatar shape="square" size={56} icon={<PictureOutlined />} className="bg-gray-200 dark:bg-gray-700" />
                        )}
                        <div>
                            <div className="font-semibold text-gray-900 dark:text-white">
                                {t('admin.rooms.table.roomNumber')}: {record.number}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">
                                {record.type?.name || '-'}
                            </div>
                            <div className="text-xs text-gray-400 dark:text-gray-500">
                                {t('admin.rooms.table.floor')}: {record.floor}
                            </div>
                        </div>
                    </div>
                )
            }
        },
        {
            title: t('admin.rooms.table.hotel'),
            key: 'hotel',
            width: 200,
            render: (_, record) => (
                <div>
                    <div className="font-medium text-gray-900 dark:text-white">{record.hotel?.name || '-'}</div>
                    <div className="text-xs text-gray-500 dark:text-gray-400 truncate max-w-[180px]">
                        {record.hotel?.address || '-'}
                    </div>
                </div>
            )
        },
        {
            title: t('admin.rooms.table.beds'),
            key: 'beds',
            width: 110,
            render: (_, record) => (
                <div className="space-y-1">
                    {record.bedSingle > 0 && (
                        <Tag color="blue">{record.bedSingle} {t('admin.rooms.detail.singleBed')}</Tag>
                    )}
                    {record.bedDouble > 0 && (
                        <Tag color="purple">{record.bedDouble} {t('admin.rooms.detail.doubleBed')}</Tag>
                    )}
                </div>
            )
        },
        {
            title: t('admin.rooms.table.capacity'),
            key: 'capacity',
            width: 90,
            align: 'center',
            render: (_, record) => (
                <div className="flex items-center justify-center gap-1">
                    <UserOutlined className="text-gray-400" />
                    <span className="font-medium">{record.capacity}</span>
                </div>
            )
        },
        {
            title: t('admin.rooms.table.price'),
            key: 'price',
            width: 120,
            render: (_, record) => (
                <div className="font-semibold text-green-600 dark:text-green-400">
                    {formatPrice(record.type?.pricePerNight || 0)}
                </div>
            )
        },
        {
            title: t('admin.rooms.table.status'),
            dataIndex: 'status',
            key: 'status',
            width: 110,
            render: (status) => {
                const config = {
                    AVAILABLE: { color: 'success', text: t('admin.rooms.status.available') },
                    LOCK: { color: 'error', text: t('admin.rooms.status.lock') },
                }
                const c = config[status] || { color: 'default', text: status }
                return <Badge status={c.color} text={c.text} />
            }
        },
        {
            title: t('admin.rooms.table.balcony'),
            key: 'balcony',
            width: 100,
            align: 'center',
            render: (_, record) => (
                record.hasBalcony
                    ? <Tag color="green">{t('admin.rooms.detail.yes')}</Tag>
                    : <Tag>{t('admin.rooms.detail.no')}</Tag>
            )
        },
        {
            title: t('admin.rooms.table.images'),
            key: 'images',
            width: 90,
            align: 'center',
            render: (_, record) => (
                <Tag>{record.images?.length || 0}</Tag>
            )
        },
        {
            title: t('admin.rooms.table.createdAt'),
            key: 'createdAt',
            width: 100,
            render: (_, record) => (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {dayjs(record.createdAt).format('DD/MM/YYYY')}
                </span>
            )
        },
        {
            title: t('admin.rooms.table.actions'),
            key: 'actions',
            width: 160,
            fixed: 'right',
            render: (_, record) => (
                <Space>
                    <Tooltip title={t('admin.rooms.detail.view')}>
                        <Button
                            variant='solid'
                            color='purple'
                            icon={<LinkOutlined />}
                            onClick={() => window.open(`/rooms/${record.id}`, '_blank')}
                        />
                    </Tooltip>
                    <ViewButton
                        onClick={() => onViewDetail(record)}
                        title={t('admin.rooms.detail.view')}
                    />
                    <EditButton
                        onClick={() => onEdit(record)}
                        title={t('admin.rooms.detail.edit')}
                    />
                    <DeleteButton
                        title='admin.rooms.confirm.deleteTitle'
                        message='admin.rooms.confirm.deleteOk'
                        cancelText='admin.rooms.confirm.deleteCancel'
                        onClick={() => onDelete(record.id)}
                    />
                </Space>
            )
        }
    ]

    return (
        <Table
            columns={columns}
            dataSource={rooms}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1400 }}
            pagination={{
                current: pagination?.currentPage || 1,
                total: pagination?.totalItems || rooms.length,
                pageSize: pagination?.itemsPerPage || 10,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                onChange: onPageChange,
                showTotal: (total, range) =>
                    t('admin.rooms.pagination.total', { start: range[0], end: range[1], total })
            }}
        />
    )
}

export default RoomTable
