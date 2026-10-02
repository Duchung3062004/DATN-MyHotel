import React from 'react'
import { Modal, Button, Descriptions, Badge, Tag, Image, Divider, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { HomeOutlined, UserOutlined, EnvironmentOutlined, PhoneOutlined, MailOutlined, CarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title } = Typography

const RoomDetailModal = ({ visible, room, onClose, onEdit }) => {
    const { t } = useTranslation()

    if (!room) return null

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price)
    }

    const statusConfig = {
        AVAILABLE: { color: 'success', text: t('admin.rooms.status.available') },
        OCCUPIED: { color: 'warning', text: t('admin.rooms.status.occupied') },
        MAINTENANCE: { color: 'error', text: t('admin.rooms.status.maintenance') }
    }
    const sc = statusConfig[room.status] || { color: 'default', text: room.status }

    const sortedImages = [...(room.images || [])].sort((a, b) => a.displayOrder - b.displayOrder)

    return (
        <Modal
            title={
                <div className="flex items-center gap-2">
                    <HomeOutlined />
                    <span>{t('admin.rooms.detail.title')}</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose}>
                    {t('admin.rooms.detail.close')}
                </Button>,
                <Button
                    key="edit"
                    type="primary"
                    onClick={() => {
                        onClose()
                        onEdit(room)
                    }}
                >
                    {t('admin.rooms.detail.edit')}
                </Button>
            ]}
            width={900}
        >
            <div className="space-y-6">
                {/* Room Header */}
                <div className="flex items-center gap-4">
                    <div className="w-20 h-20 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                        <HomeOutlined className="text-3xl text-blue-600" />
                    </div>
                    <div>
                        <Title level={3} className="!mb-1">
                            {t('admin.rooms.table.roomNumber')}: {room.number}
                        </Title>
                        <div className="flex items-center gap-3">
                            <Badge status={sc.color} text={sc.text} />
                            <span className="text-gray-500">•</span>
                            <span className="text-gray-600 dark:text-gray-400">{room.type?.name}</span>
                        </div>
                    </div>
                </div>

                <Divider />

                {/* Gallery */}
                {sortedImages.length > 0 ? (
                    <div>
                        <Title level={5}>{t('admin.rooms.detail.gallery')}</Title>
                        <div className="grid grid-cols-4 gap-3">
                            <Image.PreviewGroup>
                                {sortedImages.map((img) => (
                                    <Image
                                        key={img.id}
                                        src={img.imageURL}
                                        alt={`Room ${room.number}`}
                                        className="rounded-lg object-cover"
                                        style={{ width: '100%', height: 120, objectFit: 'cover' }}
                                    />
                                ))}
                            </Image.PreviewGroup>
                        </div>
                    </div>
                ) : (
                    <div className="text-center py-4 text-gray-400">
                        {t('admin.rooms.detail.noImages')}
                    </div>
                )}

                <Divider />

                {/* Room Info */}
                <div>
                    <Title level={5}>{t('admin.rooms.detail.roomInfo')}</Title>
                    <Descriptions column={2} bordered size="small">
                        <Descriptions.Item label={t('admin.rooms.table.roomNumber')}>
                            {room.number}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.rooms.table.floor')}>
                            {room.floor}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.rooms.detail.roomType')}>
                            {room.type?.name || '-'}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.rooms.detail.pricePerNight')}>
                            <span className="font-semibold text-green-600">
                                {formatPrice(room.type?.pricePerNight || 0)}
                            </span>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.rooms.table.capacity')}>
                            <UserOutlined className="mr-1" />
                            {room.capacity} {t('admin.rooms.detail.guests')}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.rooms.table.beds')}>
                            <div className="flex gap-2">
                                {room.bedSingle > 0 && (
                                    <Tag color="blue">{room.bedSingle} {t('admin.rooms.detail.singleBed')}</Tag>
                                )}
                                {room.bedDouble > 0 && (
                                    <Tag color="purple">{room.bedDouble} {t('admin.rooms.detail.doubleBed')}</Tag>
                                )}
                            </div>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.rooms.table.balcony')}>
                            {room.hasBalcony
                                ? <Tag color="green">{t('admin.rooms.detail.hasBalcony')}</Tag>
                                : <Tag>{t('admin.rooms.detail.noBalcony')}</Tag>
                            }
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.rooms.table.status')}>
                            <Badge status={sc.color} text={sc.text} />
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.rooms.table.createdAt')} span={2}>
                            {dayjs(room.createdAt).format('DD/MM/YYYY HH:mm')}
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                {/* Room Type Description */}
                {room.type?.description && (
                    <>
                        <Divider />
                        <div>
                            <Title level={5}>{t('admin.rooms.detail.description')}</Title>
                            <p className="text-gray-600 dark:text-gray-400">{room.type.description}</p>
                        </div>
                    </>
                )}

                {/* Hotel Info */}
                {room.hotel && (
                    <>
                        <Divider />
                        <div>
                            <Title level={5}>{t('admin.rooms.detail.hotelInfo')}</Title>
                            <Descriptions column={2} bordered size="small">
                                <Descriptions.Item label={t('admin.rooms.table.hotel')} span={2}>
                                    {room.hotel.name}
                                </Descriptions.Item>
                                <Descriptions.Item label={t('admin.rooms.detail.address')} span={2}>
                                    <EnvironmentOutlined className="mr-1 text-gray-400" />
                                    {room.hotel.address}
                                </Descriptions.Item>
                                <Descriptions.Item label={t('admin.rooms.detail.phone')}>
                                    <PhoneOutlined className="mr-1 text-gray-400" />
                                    {room.hotel.phone}
                                </Descriptions.Item>
                                <Descriptions.Item label={t('admin.rooms.detail.email')}>
                                    <MailOutlined className="mr-1 text-gray-400" />
                                    {room.hotel.email}
                                </Descriptions.Item>
                                <Descriptions.Item label={t('admin.rooms.detail.parking')}>
                                    <CarOutlined className="mr-1 text-gray-400" />
                                    {room.hotel.hasParking
                                        ? <Tag color="green">{t('admin.rooms.detail.yes')}</Tag>
                                        : <Tag>{t('admin.rooms.detail.no')}</Tag>
                                    }
                                </Descriptions.Item>
                            </Descriptions>
                        </div>
                    </>
                )}
            </div>
        </Modal>
    )
}

export default RoomDetailModal
