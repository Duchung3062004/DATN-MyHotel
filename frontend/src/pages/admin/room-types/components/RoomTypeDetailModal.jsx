import React, { useMemo } from 'react'
import { Modal, Button, Descriptions, Tag, Divider, Typography, Spin, Alert, Table, Image } from 'antd'
import { useTranslation } from 'react-i18next'
import { AppstoreOutlined, DollarOutlined, HomeOutlined, EnvironmentOutlined, PhoneOutlined, MailOutlined, CarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title } = Typography

const formatPrice = (value) => {
    const n = Number(String(value ?? '').replace(/,/g, ''))
    if (Number.isNaN(n)) return '—'
    return new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
}

const RoomTypeDetailModal = ({ visible, roomType, loading, loadError, onClose, onEdit }) => {
    const { t } = useTranslation()

    const roomColumns = useMemo(
        () => [
            {
                title: t('admin.roomTypes.detail.roomNumber'),
                dataIndex: 'number',
                key: 'number',
                width: 96
            },
            {
                title: t('admin.roomTypes.detail.roomFloor'),
                dataIndex: 'floor',
                key: 'floor',
                width: 80
            },
            {
                title: t('admin.roomTypes.detail.roomCapacity'),
                dataIndex: 'capacity',
                key: 'capacity',
                width: 100
            },
            {
                title: t('admin.roomTypes.detail.roomBeds'),
                key: 'beds',
                width: 140,
                render: (_, record) =>
                    t('admin.roomTypes.detail.roomBedsValue', {
                        single: record.bedSingle ?? 0,
                        double: record.bedDouble ?? 0
                    })
            },
            {
                title: t('admin.roomTypes.detail.roomBalcony'),
                dataIndex: 'hasBalcony',
                key: 'hasBalcony',
                width: 110,
                render: (v) =>
                    v ? (
                        <Tag color="blue">{t('admin.hotels.parking.yes')}</Tag>
                    ) : (
                        <Tag>{t('admin.hotels.parking.no')}</Tag>
                    )
            },
            {
                title: t('admin.roomTypes.detail.roomStatus'),
                dataIndex: 'status',
                key: 'status',
                width: 120,
                render: (status) => {
                    if (status === 'AVAILABLE') {
                        return <Tag color="green">{t('admin.roomTypes.detail.roomStatusAvailable')}</Tag>
                    }
                    if (status === 'LOCK') {
                        return <Tag color="red">{t('admin.roomTypes.detail.roomStatusLock')}</Tag>
                    }
                    return <Tag>{status ?? '—'}</Tag>
                }
            }
        ],
        [t]
    )

    const rooms = roomType?.rooms ?? []
    const canShowContent = !loading && !loadError && roomType
    const showEdit = canShowContent

    return (
        <Modal
            title={
                <div className="flex items-center gap-2">
                    <AppstoreOutlined className="text-blue-600" />
                    <span>{t('admin.roomTypes.detail.title')}</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose}>
                    {t('admin.roomTypes.detail.close')}
                </Button>,
                showEdit ? (
                    <Button
                        key="edit"
                        type="primary"
                        onClick={() => {
                            onClose()
                            onEdit(roomType)
                        }}
                    >
                        {t('admin.roomTypes.detail.edit')}
                    </Button>
                ) : null
            ].filter(Boolean)}
            width={900}
        >
            {loading && (
                <div className="flex justify-center py-16">
                    <Spin size="large" />
                </div>
            )}

            {loadError && !loading && (
                <Alert
                    type="error"
                    message={t('admin.roomTypes.detail.loadError')}
                    showIcon
                    className="mb-4"
                />
            )}

            {canShowContent && (
                <div className="space-y-6">
                    <div className="bg-gradient-to-r from-blue-500 to-indigo-600 dark:from-blue-600 dark:to-indigo-700 rounded-2xl p-6 text-white">
                        <div className="flex items-center justify-between gap-4 flex-wrap">
                            <div className="min-w-0 flex-1">
                                <div className="text-sm opacity-80 mb-1">
                                    {t('admin.roomTypes.detail.name')}
                                </div>
                                <div className="text-2xl font-bold">{roomType.name}</div>
                                <div className="text-sm opacity-80 mt-2 max-w-xl">
                                    {roomType.description ?? '—'}
                                </div>
                            </div>
                            <div className="text-right shrink-0">
                                <div className="text-sm opacity-80">{t('admin.roomTypes.detail.price')}</div>
                                <div className="text-3xl font-bold">
                                    {formatPrice(roomType.pricePerNight)}
                                </div>
                                <div className="text-xs opacity-70">
                                    / {t('admin.roomTypes.detail.pricePerNightHint')}
                                </div>
                            </div>
                        </div>
                    </div>

                    <div>
                        <Title level={5}>{t('admin.roomTypes.detail.basicInfo')}</Title>
                        <Descriptions column={2} bordered size="small">
                            <Descriptions.Item label={t('admin.roomTypes.detail.name')}>
                                {roomType.name}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.roomTypes.detail.price')}>
                                <Tag icon={<DollarOutlined />} color="green" className="font-semibold">
                                    {formatPrice(roomType.pricePerNight)}
                                </Tag>
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.roomTypes.detail.description')} span={2}>
                                {roomType.description ?? '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.roomTypes.detail.createdAt')}>
                                {roomType.createdAt
                                    ? dayjs(roomType.createdAt).format('DD/MM/YYYY HH:mm')
                                    : '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.roomTypes.detail.updatedAt')}>
                                {roomType.updatedAt
                                    ? dayjs(roomType.updatedAt).format('DD/MM/YYYY HH:mm')
                                    : '—'}
                            </Descriptions.Item>
                        </Descriptions>
                    </div>

                    {roomType.hotel && (
                        <>
                            <Divider />
                            <div>
                                <Title level={5}>{t('admin.roomTypes.detail.hotelInfo')}</Title>
                                {roomType.hotel.bannerURL ? (
                                    <div className="rounded-xl overflow-hidden mb-4">
                                        <Image
                                            src={roomType.hotel.bannerURL}
                                            alt={roomType.hotel.name}
                                            className="w-full object-cover"
                                            style={{ maxHeight: 200, width: '100%', objectFit: 'cover' }}
                                        />
                                    </div>
                                ) : null}
                                <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-5">
                                    <div className="flex items-center gap-3 mb-4 flex-wrap">
                                        <div className="w-12 h-12 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center shrink-0">
                                            <HomeOutlined className="text-2xl text-blue-600" />
                                        </div>
                                        <div className="min-w-0 flex-1">
                                            <div className="font-bold text-lg text-gray-900 dark:text-white">
                                                {roomType.hotel.name}
                                            </div>
                                            <div className="text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                                <EnvironmentOutlined />
                                                <span>{roomType.hotel.address}</span>
                                            </div>
                                            <div className="mt-2">
                                                {roomType.hotel.hasParking ? (
                                                    <Tag icon={<CarOutlined />} color="green">
                                                        {t('admin.hotels.parking.yes')}
                                                    </Tag>
                                                ) : (
                                                    <Tag>{t('admin.hotels.parking.no')}</Tag>
                                                )}
                                            </div>
                                        </div>
                                    </div>
                                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                                        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 rounded-lg px-3 py-2">
                                            <PhoneOutlined className="text-blue-500 shrink-0" />
                                            <span>{roomType.hotel.phone ?? '—'}</span>
                                        </div>
                                        <div className="flex items-center gap-2 text-gray-700 dark:text-gray-300 bg-white dark:bg-gray-700 rounded-lg px-3 py-2">
                                            <MailOutlined className="text-purple-500 shrink-0" />
                                            <span>{roomType.hotel.email ?? '—'}</span>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </>
                    )}

                    <Divider />

                    <div>
                        <Title level={5}>{t('admin.roomTypes.detail.roomsSection')}</Title>
                        <Table
                            size="small"
                            rowKey="id"
                            columns={roomColumns}
                            dataSource={rooms}
                            pagination={{ pageSize: 8, showSizeChanger: false }}
                            scroll={{ x: 640 }}
                            locale={{ emptyText: t('admin.roomTypes.detail.roomsEmpty') }}
                        />
                    </div>
                </div>
            )}
        </Modal>
    )
}

export default RoomTypeDetailModal
