import React, { useMemo } from 'react'
import { Modal, Button, Descriptions, Tag, Divider, Typography, Image, Spin, Alert, Table } from 'antd'
import { useTranslation } from 'react-i18next'
import { HomeOutlined, EnvironmentOutlined, PhoneOutlined, MailOutlined, CarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title } = Typography

const formatMoney = (val) => {
    if (val == null || val === '') return '—'
    const n = Number(String(val).replace(/,/g, ''))
    if (Number.isNaN(n)) return String(val)
    return new Intl.NumberFormat('vi-VN').format(n)
}

const getRoomCoverUrl = (room) => {
    const imgs = room?.images ?? []
    const sorted = [...imgs].sort((a, b) => (a.displayOrder ?? 0) - (b.displayOrder ?? 0))
    const main = sorted.find((i) => i.isMain) ?? sorted[0]
    return main?.imageURL
}

const ITEM_TYPE_I18N = {
    FEE: 'admin.hotels.detail.itemTypeFee',
    SERVICE: 'admin.hotels.detail.itemTypeService',
    PRODUCT: 'admin.hotels.detail.itemTypeProduct'
}

const HotelDetailModal = ({ visible, hotel, loading, loadError, onClose, onEdit }) => {
    const { t } = useTranslation()

    const roomColumns = useMemo(
        () => [
            {
                title: t('admin.hotels.detail.roomPhoto'),
                dataIndex: 'images',
                key: 'cover',
                width: 72,
                render: (_, record) => {
                    const url = getRoomCoverUrl(record)
                    return url ? (
                        <Image
                            src={url}
                            alt=""
                            width={48}
                            height={48}
                            className="rounded-lg object-cover"
                            preview
                        />
                    ) : (
                        <span className="text-gray-400 dark:text-gray-500">—</span>
                    )
                }
            },
            {
                title: t('admin.hotels.detail.roomNumber'),
                dataIndex: 'number',
                key: 'number',
                width: 88
            },
            {
                title: t('admin.hotels.detail.roomFloor'),
                dataIndex: 'floor',
                key: 'floor',
                width: 72
            },
            {
                title: t('admin.hotels.detail.roomTypeName'),
                key: 'typeName',
                ellipsis: true,
                render: (_, record) => record.type?.name ?? '—'
            },
            {
                title: t('admin.hotels.detail.roomCapacity'),
                dataIndex: 'capacity',
                key: 'capacity',
                width: 96
            },
            {
                title: t('admin.hotels.detail.roomBeds'),
                key: 'beds',
                width: 120,
                render: (_, record) =>
                    t('admin.hotels.detail.roomBedsValue', {
                        single: record.bedSingle ?? 0,
                        double: record.bedDouble ?? 0
                    })
            },
            {
                title: t('admin.hotels.detail.roomBalcony'),
                dataIndex: 'hasBalcony',
                key: 'hasBalcony',
                width: 100,
                render: (v) =>
                    v ? (
                        <Tag color="blue">{t('admin.hotels.parking.yes')}</Tag>
                    ) : (
                        <Tag>{t('admin.hotels.parking.no')}</Tag>
                    )
            },
            {
                title: t('admin.hotels.detail.roomStatus'),
                dataIndex: 'status',
                key: 'status',
                width: 120,
                render: (status) => {
                    if (status === 'AVAILABLE') {
                        return <Tag color="green">{t('admin.hotels.detail.roomStatusAvailable')}</Tag>
                    }
                    if (status === 'LOCK') {
                        return <Tag color="red">{t('admin.hotels.detail.roomStatusLock')}</Tag>
                    }
                    return <Tag>{status ?? '—'}</Tag>
                }
            },
            {
                title: t('admin.hotels.detail.roomPricePerNight'),
                key: 'price',
                width: 130,
                render: (_, record) => formatMoney(record.type?.pricePerNight)
            }
        ],
        [t]
    )

    const hotelItemColumns = useMemo(
        () => [
            {
                title: t('admin.hotels.detail.itemName'),
                dataIndex: 'name',
                key: 'name',
                ellipsis: true
            },
            {
                title: t('admin.hotels.detail.itemTypeCol'),
                dataIndex: 'supplyItem.itemType',
                key: 'itemType',
                width: 120,
                render: (_, record) => t(ITEM_TYPE_I18N[record?.supplyItem?.itemType] ?? 'admin.hotels.detail.itemTypeOther')
            },
            {
                title: t('admin.hotels.detail.itemUnit'),
                dataIndex: 'supplyItem.unit',
                key: 'unit',
                width: 100,
                render: (_, record) => record?.supplyItem?.unit ?? '—'
            },
            {
                title: t('admin.hotels.detail.itemSellPrice'),
                dataIndex: 'sellPrice',
                key: 'sellPrice',
                width: 130,
                render: (v) => formatMoney(v)
            },
            {
                title: t('admin.hotels.detail.itemActive'),
                dataIndex: 'isActive',
                key: 'isActive',
                width: 100,
                render: (v) =>
                    v ? (
                        <Tag color="green">{t('admin.hotels.detail.itemStatusActive')}</Tag>
                    ) : (
                        <Tag>{t('admin.hotels.detail.itemStatusInactive')}</Tag>
                    )
            }
        ],
        [t]
    )

    const rooms = hotel?.rooms ?? []
    const hotelItems = hotel?.hotelItems ?? []
    const canShowContent = !loading && !loadError && hotel

    return (
        <Modal
            title={
                <div className="flex items-center gap-2">
                    <HomeOutlined />
                    <span>{t('admin.hotels.detail.title')}</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose}>
                    {t('admin.hotels.detail.close')}
                </Button>,
                <Button
                    key="edit"
                    type="primary"
                    onClick={() => {
                        onClose()
                        onEdit(hotel)
                    }}
                >
                    {t('admin.hotels.detail.edit')}
                </Button>
            ]}
            width={1200}
        >
            {loading && (
                <div className="flex justify-center py-16">
                    <Spin size="large" />
                </div>
            )}

            {loadError && !loading && (
                <Alert type="error" message={t('admin.hotels.detail.loadError')} showIcon className="mb-4" />
            )}

            {canShowContent && (
                <div className="space-y-6">
                    <div className="rounded-2xl overflow-hidden flex items-center gap-4">
                        {hotel.bannerURL ? (
                            <Image
                                src={hotel.bannerURL}
                                alt={hotel.name}
                                className="w-full! object-cover! rounded-2xl!"
                                style={{ maxHeight: 280, width: '100%', objectFit: 'cover' }}
                            />
                        ) : (
                            <div className="rounded-2xl bg-gray-100 dark:bg-gray-700 h-48 flex items-center justify-center text-gray-400">
                                {t('admin.hotels.detail.noBanner')}
                            </div>
                        )}
                        <div className="flex items-center gap-4">
                            <div className="w-16 h-16 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                                <HomeOutlined className="text-3xl! text-blue-600!" />
                            </div>
                            <div>
                                <Title level={3} className="mb-1!">
                                    {hotel.name}
                                </Title>
                                <div className="flex items-center gap-2 text-gray-500 dark:text-gray-400">
                                    <EnvironmentOutlined />
                                    <span>{hotel.address}</span>
                                </div>
                            </div>
                        </div>
                    </div>


                    <Divider />

                    <div>
                        <Title level={5}>{t('admin.hotels.detail.basicInfo')}</Title>
                        <Descriptions column={2} bordered size="small">
                            <Descriptions.Item label={t('admin.hotels.detail.name')} span={2}>
                                {hotel.name}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.hotels.detail.address')} span={2}>
                                <EnvironmentOutlined className="mr-1! text-gray-400!" />
                                {hotel.address}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.hotels.detail.parking')}>
                                {hotel.hasParking ? (
                                    <Tag icon={<CarOutlined />} color="green">
                                        {t('admin.hotels.parking.yes')}
                                    </Tag>
                                ) : (
                                    <Tag color="default">{t('admin.hotels.parking.no')}</Tag>
                                )}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.hotels.detail.createdAt')}>
                                {hotel.createdAt
                                    ? dayjs(hotel.createdAt).format('DD/MM/YYYY HH:mm')
                                    : '—'}
                            </Descriptions.Item>
                            {hotel.updatedAt ? (
                                <Descriptions.Item label={t('admin.hotels.detail.updatedAt')} span={2}>
                                    {dayjs(hotel.updatedAt).format('DD/MM/YYYY HH:mm')}
                                </Descriptions.Item>
                            ) : null}
                        </Descriptions>
                    </div>

                    <Divider />

                    <div>
                        <Title level={5}>{t('admin.hotels.detail.contactInfo')}</Title>
                        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                            <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 flex items-center gap-4">
                                <div className="w-12 h-12 bg-blue-100 dark:bg-blue-800/40 rounded-xl flex items-center justify-center shrink-0">
                                    <PhoneOutlined className="text-xl! text-blue-600!" />
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        {t('admin.hotels.detail.phone')}
                                    </div>
                                    <div className="font-semibold text-gray-900 dark:text-white">
                                        {hotel.phone ?? '—'}
                                    </div>
                                </div>
                            </div>
                            <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 flex items-center gap-4">
                                <div className="w-12 h-12 bg-purple-100 dark:bg-purple-800/40 rounded-xl flex items-center justify-center shrink-0">
                                    <MailOutlined className="text-xl! text-purple-600!" />
                                </div>
                                <div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">
                                        {t('admin.hotels.detail.email')}
                                    </div>
                                    <div className="font-semibold text-gray-900 dark:text-white">
                                        {hotel.email ?? '—'}
                                    </div>
                                </div>
                            </div>
                        </div>
                    </div>

                    <Divider />

                    <div>
                        <Title level={5}>{t('admin.hotels.detail.roomsSection')}</Title>
                        <Table
                            size="small"
                            rowKey="id"
                            columns={roomColumns}
                            dataSource={rooms}
                            pagination={{ pageSize: 8, showSizeChanger: false }}
                            scroll={{ x: 900 }}
                            locale={{ emptyText: t('admin.hotels.detail.roomsEmpty') }}
                        />
                    </div>

                    <Divider />

                    <div>
                        <Title level={5}>{t('admin.hotels.detail.itemsSection')}</Title>
                        <Table
                            size="small"
                            rowKey="id"
                            columns={hotelItemColumns}
                            dataSource={hotelItems}
                            pagination={{ pageSize: 8, showSizeChanger: false }}
                            scroll={{ x: 720 }}
                            locale={{ emptyText: t('admin.hotels.detail.itemsEmpty') }}
                        />
                    </div>
                </div>
            )}
        </Modal>
    )
}

export default HotelDetailModal
