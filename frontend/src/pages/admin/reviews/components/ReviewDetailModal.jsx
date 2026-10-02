import React from 'react'
import { Modal, Button, Descriptions, Divider, Typography, Rate } from 'antd'
import { useTranslation } from 'react-i18next'
import { MessageOutlined, UserOutlined, CalendarOutlined, HomeOutlined, EnvironmentOutlined, PhoneOutlined, MailOutlined, DollarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title } = Typography

const formatPrice = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

const ReviewDetailModal = ({ visible, review, onClose }) => {
    const { t } = useTranslation()

    if (!review) return null

    const booking = review.booking
    const room = booking?.room
    const hotel = room?.hotel

    return (
        <Modal
            title={
                <div className="flex items-center gap-2">
                    <MessageOutlined className="text-blue-600!" />
                    <span>{t('admin.reviews.detail.title')}</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose}>
                    {t('admin.reviews.detail.close')}
                </Button>,
            ]}
            width={800}
        >
            <div className="space-y-6">
                {/* Header Card */}
                <div className="bg-linear-to-r from-amber-400 to-orange-500 rounded-2xl p-6 text-white">
                    <div className="flex items-center justify-between">
                        <div>
                            <div className="text-sm opacity-80">{t('admin.reviews.detail.rating')}</div>
                            <Rate disabled defaultValue={review.rating} className="text-white! text-2xl! mt-1!" />
                            <div className="text-4xl font-bold mt-2">{review.rating}/5</div>
                        </div>
                        <div className="text-right max-w-xs">
                            <div className="text-sm opacity-80">{t('admin.reviews.detail.comment')}</div>
                            <div className="text-lg font-medium mt-1 italic">"{review.comment}"</div>
                            <div className="text-sm opacity-80 mt-3">{t('admin.reviews.detail.reviewDate')}</div>
                            <div className="font-semibold">{dayjs(review.createdAt).format('DD/MM/YYYY HH:mm')}</div>
                        </div>
                    </div>
                </div>

                {/* Reviewer Info */}
                {review.user && (
                    <div>
                        <Title level={5} className="flex! items-center! gap-2!">
                            <UserOutlined className="text-blue-600!" />
                            {t('admin.reviews.detail.reviewerInfo')}
                        </Title>
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.reviews.detail.reviewerName')}</div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{review.user.fullName}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                        <MailOutlined className="text-[10px]!" />{t('admin.reviews.detail.reviewerEmail')}
                                    </div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{review.user.email}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                        <PhoneOutlined className="text-[10px]!" />{t('admin.reviews.detail.reviewerPhone')}
                                    </div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{review.user.phone}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}

                <Divider />

                {/* Booking Info */}
                {booking && (
                    <div>
                        <Title level={5} className="flex! items-center! gap-2!">
                            <CalendarOutlined className="text-green-600!" />
                            {t('admin.reviews.detail.bookingInfo')}
                        </Title>
                        <Descriptions column={2} bordered size="small">
                            <Descriptions.Item label={t('admin.reviews.detail.stayPeriod')}>
                                <span className="text-green-600 font-medium">{dayjs(booking.checkinDate).format('DD/MM/YYYY')}</span>
                                {' → '}
                                <span className="text-red-500 font-medium">{dayjs(booking.checkoutDate).format('DD/MM/YYYY')}</span>
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.reviews.detail.rentalDays')}>
                                {booking.rentalDay} {t('admin.bookings.table.rentalDays').toLowerCase()}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.reviews.detail.totalPrice')}>
                                <span className="font-bold text-blue-600">
                                    <DollarOutlined className="mr-1!" />
                                    {formatPrice(booking.totalPrice)}
                                </span>
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.reviews.detail.bookingId')}>
                                <span className="font-mono text-xs">{booking.id.slice(0, 12)}...</span>
                            </Descriptions.Item>
                        </Descriptions>
                    </div>
                )}

                {/* Room & Hotel */}
                {room && hotel && (
                    <div>
                        <Title level={5} className="flex! items-center! gap-2!">
                            <HomeOutlined className="text-indigo-600!" />
                            {t('admin.reviews.detail.roomInfo')}
                        </Title>
                        <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.reviews.detail.roomNumber')}</div>
                                    <div className="font-semibold text-gray-900 dark:text-white">#{room.number}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.reviews.detail.roomType')}</div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{room.type?.name}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.reviews.detail.hotelName')}</div>
                                    <div className="font-semibold text-gray-900 dark:text-white">{hotel.name}</div>
                                </div>
                                <div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                        <EnvironmentOutlined className="text-[10px]!" />{t('admin.reviews.detail.hotelAddress')}
                                    </div>
                                    <div className="font-semibold text-gray-900 dark:text-white text-xs">{hotel.address}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                )}
            </div>
        </Modal>
    )
}

export default ReviewDetailModal
