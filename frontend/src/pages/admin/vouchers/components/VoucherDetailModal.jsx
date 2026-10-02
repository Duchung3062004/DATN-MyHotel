import React from 'react'
import { Modal, Button, Descriptions, Badge, Tag, Divider, Typography, Progress, Spin, Alert, Table, Empty } from 'antd'
import { useTranslation } from 'react-i18next'
import { GiftOutlined, EnvironmentOutlined, PhoneOutlined, MailOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title } = Typography

const isPercentDiscount = (discountType) => discountType === 'PERCENT'

const VoucherDetailModal = ({ visible, voucher, loading, loadError, onClose, onEdit }) => {
    const { t } = useTranslation()

    const formatPrice = (price) => {
        if (price === null || price === undefined || price === '') return '—'
        const n = parseFloat(price)
        if (!Number.isFinite(n) || n === 0) return '—'
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(n)
    }

    const renderBody = () => {
        if (loadError) {
            return (
                <Alert
                    type="error"
                    showIcon
                    message={t('admin.vouchers.detail.loadError')}
                    className="dark:bg-red-900/20"
                />
            )
        }

        if (loading && !voucher) {
            return (
                <div className="flex justify-center items-center py-24">
                    <Spin size="large" />
                </div>
            )
        }

        if (!voucher) {
            return (
                <Empty description={t('common.notFound')} />
            )
        }

        const now = dayjs()
        const isExpired = voucher.endAt ? dayjs(voucher.endAt).isBefore(now) : false
        const getStatus = () => {
            if (!voucher.isActive) return { color: 'default', text: t('admin.vouchers.status.inactive') }
            if (isExpired) return { color: 'error', text: t('admin.vouchers.status.expired') }
            return { color: 'success', text: t('admin.vouchers.status.active') }
        }
        const st = getStatus()

        const appliesToMap = {
            TOTAL: t('admin.vouchers.appliesTo.total'),
            ROOM: t('admin.vouchers.appliesTo.room'),
            EXTRA: t('admin.vouchers.appliesTo.extra')
        }

        const usages = Array.isArray(voucher.usages) ? voucher.usages : []
        const usedCount = usages.length
        const remaining = voucher.usageLimit ? voucher.usageLimit - usedCount : null
        const usagePercent = voucher.usageLimit ? Math.round((usedCount / voucher.usageLimit) * 100) : 0

        const usageColumns = [
            {
                title: t('admin.vouchers.detail.usageUsedAt'),
                key: 'usedAt',
                width: 160,
                render: (_, row) => (row.usedAt ? dayjs(row.usedAt).format('DD/MM/YYYY HH:mm') : '—')
            },
            {
                title: t('admin.vouchers.detail.usageCustomer'),
                key: 'user',
                width: 200,
                ellipsis: true,
                render: (_, row) => row.user?.fullName || '—'
            },
            {
                title: t('admin.vouchers.detail.usageBookingId'),
                key: 'bookingId',
                width: 120,
                render: (_, row) => (
                    <span className="font-mono text-xs">
                        {row.bookingId ? `${String(row.bookingId).slice(0, 8)}…` : '—'}
                    </span>
                )
            },
            {
                title: t('admin.vouchers.detail.usageRoom'),
                key: 'room',
                width: 90,
                align: 'center',
                render: (_, row) => row.booking?.room?.number ?? '—'
            },
            {
                title: t('admin.vouchers.detail.usageBookingStatus'),
                key: 'status',
                width: 130,
                render: (_, row) => {
                    const s = row.booking?.status
                    if (!s) return '—'
                    return (
                        <Tag className="m-0">{t(`admin.bookings.status.${s}`)}</Tag>
                    )
                }
            },
            {
                title: t('admin.vouchers.detail.usageBookingTotal'),
                key: 'total',
                width: 140,
                align: 'right',
                render: (_, row) => formatPrice(row.booking?.totalPrice)
            }
        ]

        return (
            <div className="space-y-6">
                {/* Header Card */}
                <div className={[
                    'rounded-2xl p-6 text-white relative overflow-hidden',
                    isPercentDiscount(voucher.discountType)
                        ? 'bg-linear-to-r from-purple-600 via-indigo-600 to-blue-600'
                        : 'bg-linear-to-r from-green-600 via-emerald-600 to-teal-600'
                ].join(' ')}>
                    <div className="absolute top-0 right-0 w-40 h-40 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2" />

                    <div className="relative z-10">
                        <div className="flex items-center justify-between mb-4">
                            <Tag color="rgba(255,255,255,0.2)" className="text-white! border-white/30! text-base! px-4! py-1!">
                                {voucher.code}
                            </Tag>
                            <Badge status={st.color} text={<span className="text-white">{st.text}</span>} />
                        </div>

                        <h2 className="text-2xl font-bold mb-2">{voucher.name}</h2>
                        <p className="text-white/80 mb-4">{voucher.description}</p>

                        <div className="text-4xl font-black">
                            {isPercentDiscount(voucher.discountType)
                                ? `${parseFloat(voucher.discountValue)}% ${t('admin.vouchers.off')}`
                                : formatPrice(voucher.discountValue)
                            }
                        </div>
                    </div>
                </div>

                {/* Basic Info */}
                <div>
                    <Title level={5}>{t('admin.vouchers.detail.basicInfo')}</Title>
                    <Descriptions column={2} bordered size="small">
                        <Descriptions.Item label={t('admin.vouchers.detail.code')}>
                            <Tag color="blue" className="text-base!">{voucher.code}</Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.vouchers.detail.name')}>
                            {voucher.name}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.vouchers.detail.description')} span={2}>
                            {voucher.description}
                        </Descriptions.Item>
                        {voucher.createdAt && (
                            <Descriptions.Item label={t('admin.vouchers.detail.createdAt')}>
                                {dayjs(voucher.createdAt).format('DD/MM/YYYY HH:mm')}
                            </Descriptions.Item>
                        )}
                        {voucher.updatedAt && (
                            <Descriptions.Item label={t('admin.vouchers.detail.updatedAt')}>
                                {dayjs(voucher.updatedAt).format('DD/MM/YYYY HH:mm')}
                            </Descriptions.Item>
                        )}
                    </Descriptions>
                </div>

                <Divider className="my-4!" />

                {/* Discount Info */}
                <div>
                    <Title level={5}>{t('admin.vouchers.detail.discountInfo')}</Title>
                    <Descriptions column={2} bordered size="small">
                        <Descriptions.Item label={t('admin.vouchers.detail.discountType')}>
                            <Tag color={isPercentDiscount(voucher.discountType) ? 'purple' : 'green'}>
                                {isPercentDiscount(voucher.discountType)
                                    ? t('admin.vouchers.discountType.percent')
                                    : t('admin.vouchers.discountType.fixed')
                                }
                            </Tag>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.vouchers.detail.discountValue')}>
                            <span className="font-bold text-red-500 text-lg">
                                {isPercentDiscount(voucher.discountType)
                                    ? `${parseFloat(voucher.discountValue)}%`
                                    : formatPrice(voucher.discountValue)
                                }
                            </span>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.vouchers.detail.maxDiscount')}>
                            {voucher.maxDiscount ? formatPrice(voucher.maxDiscount) : t('admin.vouchers.detail.noLimit')}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.vouchers.detail.appliesTo')}>
                            {appliesToMap[voucher.appliesTo] || voucher.appliesTo}
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                <Divider className="my-4!" />

                {/* Conditions */}
                <div>
                    <Title level={5}>{t('admin.vouchers.detail.conditionsInfo')}</Title>
                    <Descriptions column={2} bordered size="small">
                        <Descriptions.Item label={t('admin.vouchers.detail.minOrder')}>
                            {formatPrice(voucher.minOrderAmount)}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.vouchers.detail.perUserLimit')}>
                            {voucher.perUserLimit ?? t('admin.vouchers.detail.unlimited')}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.vouchers.detail.startDate')}>
                            {voucher.startAt ? dayjs(voucher.startAt).format('DD/MM/YYYY HH:mm') : '—'}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.vouchers.detail.endDate')}>
                            {voucher.endAt ? dayjs(voucher.endAt).format('DD/MM/YYYY HH:mm') : '—'}
                        </Descriptions.Item>
                    </Descriptions>
                </div>

                <Divider className="my-4!" />

                {/* Usage Statistics */}
                <div>
                    <Title level={5}>{t('admin.vouchers.detail.usageInfo')}</Title>
                    <div className="grid grid-cols-3 gap-4">
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                            <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">{usedCount}</div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">{t('admin.vouchers.detail.usedCount')}</div>
                        </div>
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                            <div className="text-2xl font-bold text-green-600 dark:text-green-400">
                                {remaining !== null ? remaining : '∞'}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">{t('admin.vouchers.detail.remaining')}</div>
                        </div>
                        <div className="bg-purple-50 dark:bg-purple-900/20 rounded-xl p-4 text-center">
                            <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">
                                {voucher.usageLimit ?? '∞'}
                            </div>
                            <div className="text-sm text-gray-500 dark:text-gray-400">{t('admin.vouchers.detail.usageLimit')}</div>
                        </div>
                    </div>
                    {voucher.usageLimit ? (
                        <Progress
                            percent={usagePercent}
                            strokeColor={usagePercent >= 100 ? '#f5222d' : usagePercent >= 75 ? '#faad14' : '#52c41a'}
                            className="mt-4"
                        />
                    ) : null}
                </div>

                {/* Usage history table */}
                {usages.length > 0 && (
                    <>
                        <Divider className="my-4!" />
                        <div>
                            <Title level={5}>{t('admin.vouchers.detail.usageHistoryTitle')}</Title>
                            <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                <Table
                                    size="small"
                                    bordered
                                    pagination={false}
                                    rowKey="id"
                                    scroll={{ x: 'max-content' }}
                                    columns={usageColumns}
                                    dataSource={usages}
                                />
                            </div>
                        </div>
                    </>
                )}

                {/* Hotel Info */}
                {voucher.hotel ? (
                    <>
                        <Divider className="my-4!" />
                        <div>
                            <Title level={5}>{t('admin.vouchers.detail.hotelInfo')}</Title>
                            <Descriptions column={2} bordered size="small">
                                <Descriptions.Item label={t('admin.vouchers.table.hotel')} span={2}>
                                    {voucher.hotel.name}
                                </Descriptions.Item>
                                <Descriptions.Item label={<><EnvironmentOutlined className="mr-1" />{t('common.labels.address')}</>} span={2}>
                                    {voucher.hotel.address}
                                </Descriptions.Item>
                                <Descriptions.Item label={<><PhoneOutlined className="mr-1" />{t('common.labels.phone')}</>}>
                                    {voucher.hotel.phone}
                                </Descriptions.Item>
                                <Descriptions.Item label={<><MailOutlined className="mr-1" />{t('common.labels.email')}</>}>
                                    {voucher.hotel.email}
                                </Descriptions.Item>
                            </Descriptions>
                        </div>
                    </>
                ) : (
                    <>
                        <Divider className="my-4!" />
                        <div className="bg-cyan-50 dark:bg-cyan-900/20 rounded-xl p-4 text-center">
                            <Tag color="cyan" className="text-base!">{t('admin.vouchers.detail.allHotels')}</Tag>
                        </div>
                    </>
                )}
            </div>
        )
    }

    return (
        <Modal
            title={
                <div className="flex items-center gap-2">
                    <GiftOutlined className="text-violet-600 dark:text-violet-400" />
                    <span>{t('admin.vouchers.detail.title')}</span>
                </div>
            }
            open={visible}
            onCancel={onClose}
            footer={[
                <Button key="close" onClick={onClose}>
                    {t('admin.vouchers.detail.close')}
                </Button>,
                <Button
                    key="edit"
                    type="primary"
                    disabled={loading || loadError || !voucher}
                    onClick={() => {
                        if (!voucher) return
                        onClose()
                        onEdit(voucher)
                    }}
                >
                    {t('admin.vouchers.detail.edit')}
                </Button>
            ]}
            width={1200}
            destroyHidden
        >
            {renderBody()}
        </Modal>
    )
}

export default VoucherDetailModal
