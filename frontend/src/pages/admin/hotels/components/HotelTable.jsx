import React from 'react'
import { Table, Space, Button, Tooltip, Popconfirm, Tag, Image, Avatar } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    EyeOutlined,
    EditOutlined,
    DeleteOutlined,
    PhoneOutlined,
    MailOutlined,
    EnvironmentOutlined,
    CarOutlined,
    PictureOutlined
} from '@ant-design/icons'
import dayjs from 'dayjs'

const HotelTable = ({
    hotels,
    loading,
    onViewDetail,
    onEdit,
    onDelete,
    pagination,
    onPageChange
}) => {
    const { t } = useTranslation()

    const columns = [
        {
            title: t('admin.hotels.table.hotel'),
            key: 'hotel',
            width: 320,
            render: (_, record) => (
                <div className="flex items-center gap-3">
                    {record.bannerURL ? (
                        <Image
                            src={record.bannerURL}
                            alt={record.name}
                            width={72}
                            height={48}
                            className="rounded-lg object-cover"
                            preview={false}
                        />
                    ) : (
                        <Avatar shape="square" size={48} icon={<PictureOutlined />} className="bg-gray-200 dark:bg-gray-700 shrink-0" style={{ width: 72 }} />
                    )}
                    <div className="min-w-0">
                        <div className="font-semibold text-gray-900 dark:text-white text-base">
                            {record.name}
                        </div>
                        <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1 truncate">
                            <EnvironmentOutlined className="shrink-0" />
                            <span className="truncate">{record.address}</span>
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: t('admin.hotels.table.phone'),
            key: 'phone',
            width: 150,
            render: (_, record) => (
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <PhoneOutlined className="text-blue-500" />
                    <span>{record.phone}</span>
                </div>
            )
        },
        {
            title: t('admin.hotels.table.email'),
            key: 'email',
            width: 220,
            render: (_, record) => (
                <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300">
                    <MailOutlined className="text-purple-500" />
                    <span className="truncate">{record.email}</span>
                </div>
            )
        },
        {
            title: t('admin.hotels.table.parking'),
            key: 'parking',
            width: 130,
            align: 'center',
            render: (_, record) => (
                record.hasParking
                    ? <Tag icon={<CarOutlined />} color="green">{t('admin.hotels.parking.yes')}</Tag>
                    : <Tag color="default">{t('admin.hotels.parking.no')}</Tag>
            )
        },
        {
            title: t('admin.hotels.table.createdAt'),
            key: 'createdAt',
            width: 130,
            render: (_, record) => (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {dayjs(record.createdAt).format('DD/MM/YYYY')}
                </span>
            )
        },
        {
            title: t('admin.hotels.table.actions'),
            key: 'actions',
            width: 140,
            fixed: 'right',
            render: (_, record) => (
                <Space>
                    <Tooltip title={t('admin.hotels.detail.title')}>
                        <Button
                            variant='solid'
                            color='primary'
                            icon={<EyeOutlined />}
                            onClick={() => onViewDetail(record)}
                        />
                    </Tooltip>
                    <Tooltip title={t('admin.hotels.detail.edit')}>
                        <Button
                            variant='solid'
                            color='orange'
                            icon={<EditOutlined />}
                            onClick={() => onEdit(record)}
                        />
                    </Tooltip>
                    <Tooltip title={t('admin.hotels.confirm.deleteOk')}>
                        <Popconfirm
                            title={t('admin.hotels.confirm.deleteTitle')}
                            onConfirm={() => onDelete(record.id)}
                            okText={t('admin.hotels.confirm.deleteOk')}
                            cancelText={t('admin.hotels.confirm.deleteCancel')}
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
            dataSource={hotels}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1100 }}
            pagination={{
                current: pagination?.currentPage || 1,
                total: pagination?.totalItems || hotels.length,
                pageSize: pagination?.itemsPerPage || 10,
                showSizeChanger: true,
                showQuickJumper: true,
                pageSizeOptions: ['10', '20', '50'],
                onChange: onPageChange,
                showTotal: (total, range) =>
                    t('admin.hotels.pagination.total', { start: range[0], end: range[1], total })
            }}
        />
    )
}

export default HotelTable
