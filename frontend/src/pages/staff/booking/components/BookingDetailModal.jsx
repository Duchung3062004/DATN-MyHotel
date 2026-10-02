import React from 'react'
import { Modal, Button, Descriptions, Tag, Divider, Typography, Badge, Table, Empty, Space, Popconfirm, InputNumber, Tooltip } from 'antd'
import { useTranslation } from 'react-i18next'
import { CalendarOutlined, UserOutlined, HomeOutlined, PhoneOutlined, MailOutlined, DollarOutlined, EnvironmentOutlined, ShoppingOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'

const { Title } = Typography

const formatPrice = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

const renderVoucherDiscount = (voucher) => {
    if (!voucher) return '—'
    if (voucher.discountType === 'PERCENT') return `${voucher.discountValue}%`
    return formatPrice(voucher.discountValue)
}

const statusConfig = {
    PENDING: { color: 'warning', badgeStatus: 'warning' },
    CONFIRMED: { color: 'success', badgeStatus: 'success' },
    CHECKED_IN: { color: 'processing', badgeStatus: 'processing' },
    CHECKED_OUT: { color: 'default', badgeStatus: 'default' },
    CANCELLED: { color: 'error', badgeStatus: 'error' }
}

const paymentSummaryStatusConfig = {
    UNPAID: { color: 'default', label: 'Chưa thanh toán' },
    PARTIALLY_PAID: { color: 'processing', label: 'Thanh toán một phần' },
    PAID: { color: 'success', label: 'Đã thanh toán' },
    OVERPAID: { color: 'warning', label: 'Thanh toán dư' }
}

const BookingDetailModal = ({ visible, booking, onClose, onUpdateChargeQuantity, onDeleteCharge, chargeActionLoading = false }) => {
    const { t } = useTranslation()

    const [quantityModalOpen, setQuantityModalOpen] = React.useState(false)
    const [editingCharge, setEditingCharge] = React.useState(null)
    const [editQuantity, setEditQuantity] = React.useState(1)

    if (!booking) return null

    const config = statusConfig[booking.status] || statusConfig.PENDING
    const rentalDays = Math.max(dayjs(booking.checkoutDate).diff(dayjs(booking.checkinDate), 'day'), 0)

    const charges = Array.isArray(booking.charges) ? booking.charges : []
    const chargesTotal = charges.reduce((sum, row) => sum + Number(row?.amount || 0), 0)
    const paymentSummary = booking?.paymentSummary || {}
    const paymentHistory = Array.isArray(paymentSummary.payments) ? paymentSummary.payments : []
    const paymentConfig = paymentSummaryStatusConfig[paymentSummary.paymentStatus] || paymentSummaryStatusConfig.UNPAID

    const showChargeActions = booking.status === 'CHECKED_IN'

    const openEditQuantity = (row) => {
        setEditingCharge(row)
        setEditQuantity(Number(row.quantity))
        setQuantityModalOpen(true)
    }

    const handleSaveQuantity = async () => {
        if (!editingCharge?.id || !booking?.id) return
        if (!editQuantity || Number(editQuantity) <= 0) return
        try {
            await onUpdateChargeQuantity({
                chargeId: editingCharge.id,
                quantity: editQuantity,
                bookingId: booking.id
            })
            setQuantityModalOpen(false)
            setEditingCharge(null)
        } catch {
            /* Error toast handled by parent */
        }
    }

    const handleDeleteCharge = async (row) => {
        if (!row?.id || !booking?.id) return
        try {
            await onDeleteCharge({ chargeId: row.id, bookingId: booking.id })
        } catch {
            /* Error toast handled by parent */
        }
    }

    const headerBgClass =
        booking.status === 'CONFIRMED' ? 'bg-linear-to-r from-green-500 to-emerald-600' :
            booking.status === 'CANCELLED' ? 'bg-linear-to-r from-red-500 to-rose-600' :
                booking.status === 'CHECKED_IN' ? 'bg-linear-to-r from-teal-500 to-cyan-600' :
                    booking.status === 'CHECKED_OUT' ? 'bg-linear-to-r from-slate-600 to-slate-800' :
                        'bg-linear-to-r from-blue-500 to-indigo-600'

    return (
        <>
            <Modal
                title={
                    <div className="flex items-center gap-2">
                        <CalendarOutlined className="text-blue-600" />
                        <span>{t('admin.bookings.detail.title')}</span>
                    </div>
                }
                open={visible}
                onCancel={onClose}
                footer={[
                    <Button key="close" onClick={onClose}>
                        {t('admin.bookings.detail.close')}
                    </Button>,
                ]}
                width={1200}
            >
                <div className="space-y-6">
                    {/* Header Card */}
                    <div className={['rounded-2xl p-6 text-white', headerBgClass].join(' ')}>
                        <div className="flex items-center justify-between">
                            <div>
                                <div className="text-sm opacity-80">{t('admin.bookings.detail.bookingId')}</div>
                                <div className="text-sm font-mono opacity-90 mt-0.5">{booking.id.slice(0, 8)}...</div>
                                <div className="text-sm opacity-80 mt-2">{t('admin.bookings.detail.bookingDate')}</div>
                                <div className="font-semibold">{dayjs(booking.createdAt).format('DD/MM/YYYY HH:mm')}</div>
                            </div>
                            <div className="text-right">
                                <Badge status={config.badgeStatus} text={
                                    <Tag color={config.color} className="font-bold text-base px-4 py-1">
                                        {t(`admin.bookings.status.${booking.status}`)}
                                    </Tag>
                                } />
                                <div className="text-3xl font-bold mt-3">
                                    {formatPrice(booking.totalPrice)}
                                </div>
                            </div>
                        </div>

                        {booking?.note && (
                            <>
                                <Divider />
                                <div className="">
                                    <div className="text-sm opacity-80">{t('admin.bookings.note')}</div>
                                    <div className="text-sm font-mono mt-0.5">{booking?.note || '—'}</div>
                                </div>
                            </>
                        )}
                    </div>

                    {/* Dates */}
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                        <div className="bg-green-50 dark:bg-green-900/20 rounded-xl p-4 text-center">
                            <div className="text-sm text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.checkin')}</div>
                            <div className="text-lg font-bold text-green-600 mt-1">{dayjs(booking.checkinDate).format('DD/MM/YYYY')}</div>
                        </div>
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-xl p-4 text-center">
                            <div className="text-sm text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.rentalDays')}</div>
                            <div className="text-2xl font-bold text-blue-600 mt-1">{rentalDays}</div>
                        </div>
                        <div className="bg-red-50 dark:bg-red-900/20 rounded-xl p-4 text-center">
                            <div className="text-sm text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.checkout')}</div>
                            <div className="text-lg font-bold text-red-500 mt-1">{dayjs(booking.checkoutDate).format('DD/MM/YYYY')}</div>
                        </div>
                    </div>

                    <Divider />

                    {/* Customer Info */}
                    {booking.customer && (
                        <div>
                            <Title level={5} className="flex items-center gap-2">
                                <UserOutlined className="text-blue-600" />
                                {t('admin.bookings.detail.customerInfo')}
                            </Title>
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.customerName')}</div>
                                        <div className="font-semibold text-gray-900 dark:text-white">{booking.customer.fullName}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                            <MailOutlined className="text-[10px]" />{t('admin.bookings.detail.customerEmail')}
                                        </div>
                                        <div className="font-semibold text-gray-900 dark:text-white">{booking.customer.email}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                            <PhoneOutlined className="text-[10px]" />{t('admin.bookings.detail.customerPhone')}
                                        </div>
                                        <div className="font-semibold text-gray-900 dark:text-white">{booking.customer.phone}</div>
                                    </div>
                                </div>
                            </div>
                        </div>
                    )}

                    {/* Room Info */}
                    {booking.room && (
                        <div>
                            <Title level={5} className="flex items-center gap-2">
                                <HomeOutlined className="text-indigo-600" />
                                {t('admin.bookings.detail.roomInfo')}
                            </Title>
                            <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4">
                                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.roomNumber')}</div>
                                        <div className="font-semibold text-gray-900 dark:text-white">{booking.room.number}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.roomFloor')}</div>
                                        <div className="font-semibold text-gray-900 dark:text-white">{booking.room.floor}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.roomType')}</div>
                                        <div className="font-semibold text-gray-900 dark:text-white">{booking.room.type?.name}</div>
                                    </div>
                                    <div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.hotelName')}</div>
                                        <div className="font-semibold text-gray-900 dark:text-white">{booking.room.hotel?.name}</div>
                                    </div>
                                </div>
                                {booking.room.hotel?.address && (
                                    <div className="mt-3 text-sm text-gray-500 dark:text-gray-400 flex items-center gap-1">
                                        <EnvironmentOutlined />
                                        {booking.room.hotel.address}
                                    </div>
                                )}
                            </div>
                        </div>
                    )}

                    <Divider />

                    {/* Pricing */}
                    <div>
                        <Title level={5} className="flex items-center gap-2">
                            <DollarOutlined className="text-green-600" />
                            {t('admin.bookings.detail.pricingInfo')}
                        </Title>
                        <Descriptions column={2} bordered size="small">
                            <Descriptions.Item label={t('admin.bookings.detail.unitPrice')}>
                                {formatPrice(booking.pricePerNight)}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.bookings.detail.rentalDays')}>
                                {rentalDays}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.bookings.detail.roomAmount')}>
                                {formatPrice(booking.roomSubtotal)}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.bookings.detail.extraAmount')}>
                                {formatPrice(booking.extraAmount)}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.bookings.detail.discountAmount')}>
                                <span className="text-green-600">-{formatPrice(booking.discountAmount)}</span>
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.bookings.detail.totalPrice')}>
                                <span className="text-xl font-bold text-blue-600">{formatPrice(booking.totalPrice)}</span>
                            </Descriptions.Item>
                            <Descriptions.Item label={t('admin.bookings.detail.voucher')} span={2}>
                                {booking.voucher ? (
                                    <div className="space-y-2">
                                        <div className="flex flex-wrap items-center gap-2">
                                            <Tag color="purple" className="font-medium">{booking.voucher.code}</Tag>
                                            <span className="font-semibold text-gray-900 dark:text-white">{booking.voucher.name}</span>
                                        </div>
                                        <div className="text-sm text-gray-600 dark:text-gray-300">
                                            {booking.voucher.description || '—'}
                                        </div>
                                        <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-sm">
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.voucherType')}: </span>
                                                <span className="font-medium">{booking.voucher.discountType}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.voucherValue')}: </span>
                                                <span className="font-medium text-green-600">-{renderVoucherDiscount(booking.voucher)}</span>
                                            </div>
                                            <div>
                                                <span className="text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.voucherMinOrder')}: </span>
                                                <span className="font-medium">{formatPrice(booking.voucher.minOrderAmount)}</span>
                                            </div>
                                        </div>
                                        {booking.voucher.discountType === 'PERCENT' && booking.voucher.maxDiscount && (
                                            <div className="text-sm">
                                                <span className="text-gray-500 dark:text-gray-400">{t('admin.bookings.detail.voucherMaxDiscount')}: </span>
                                                <span className="font-medium">{formatPrice(booking.voucher.maxDiscount)}</span>
                                            </div>
                                        )}
                                    </div>
                                ) : booking.voucherId
                                    ? <Tag color="purple">{booking.voucherId.slice(0, 8)}...</Tag>
                                    : <span className="text-gray-400">{t('admin.bookings.detail.noVoucher')}</span>
                                }
                            </Descriptions.Item>
                        </Descriptions>
                    </div>

                    <Divider />

                    <div>
                        <Title level={5} className="flex items-center gap-2">
                            <DollarOutlined className="text-emerald-600" />
                            {t('admin.bookings.actions.recordPaymentTitle', 'Ghi nhận thanh toán')}
                        </Title>
                        <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
                            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-3">
                                <div className="text-xs text-gray-500">{t('admin.bookings.table.totalPrice', 'Tổng tiền')}</div>
                                <div className="font-semibold">{formatPrice(paymentSummary.totalPrice || booking.totalPrice || 0)}</div>
                            </div>
                            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-3">
                                <div className="text-xs text-gray-500">{t('admin.bookings.table.paymentAmount', 'Đã thanh toán')}</div>
                                <div className="font-semibold text-emerald-600">{formatPrice(paymentSummary.totalPaid || 0)}</div>
                            </div>
                            <div className="rounded-xl border border-orange-200 dark:border-orange-700 p-3">
                                <div className="text-xs text-gray-500">{t('admin.bookings.table.remainingAmount', 'Còn lại')}</div>
                                <div className="font-semibold text-orange-600">{formatPrice(Math.max(Number(paymentSummary.remaining || 0), 0))}</div>
                            </div>
                            <div className="rounded-xl border border-gray-200 dark:border-gray-700 p-3">
                                <div className="text-xs text-gray-500">{t('admin.bookings.actions.paymentStatus', 'Trạng thái thanh toán')}</div>
                                <Tag color={paymentConfig.color} className="mt-1 mb-0">
                                    {t(`admin.bookings.paymentStatus.${paymentSummary.paymentStatus || 'UNPAID'}`, paymentConfig.label)}
                                </Tag>
                            </div>
                        </div>

                        <div className="mt-3 rounded-xl border border-gray-200 dark:border-gray-700 p-3">
                            <div className="text-sm font-medium mb-2">
                                {t('admin.bookings.actions.paymentHistory', 'Lịch sử thanh toán')}
                            </div>
                            {paymentHistory.length === 0 ? (
                                <Empty image={Empty.PRESENTED_IMAGE_SIMPLE} description={t('admin.bookings.actions.noPaymentHistory', 'Chưa có giao dịch thanh toán nào')} />
                            ) : (
                                <Table
                                    size="small"
                                    rowKey="id"
                                    pagination={false}
                                    dataSource={paymentHistory}
                                    scroll={{ x: 'max-content' }}
                                    columns={[
                                        {
                                            title: t('admin.bookings.actions.paymentAmount', 'Số tiền'),
                                            key: 'amount',
                                            render: (_, row) => formatPrice(row.amount)
                                        },
                                        {
                                            title: t('admin.bookings.actions.paymentMethod', 'Phương thức'),
                                            dataIndex: 'method',
                                            key: 'method'
                                        },
                                        {
                                            title: t('admin.bookings.actions.paymentType', 'Loại'),
                                            dataIndex: 'type',
                                            key: 'type'
                                        },
                                        {
                                            title: t('admin.bookings.actions.paymentStatus', 'Trạng thái'),
                                            dataIndex: 'status',
                                            key: 'status'
                                        },
                                        {
                                            title: t('admin.bookings.actions.transactionRef', 'Transaction ref'),
                                            dataIndex: 'transactionRef',
                                            key: 'transactionRef',
                                            render: (value) => value || '—'
                                        },
                                        {
                                            title: t('admin.bookings.actions.paidAt', 'Thời điểm'),
                                            dataIndex: 'paidAt',
                                            key: 'paidAt',
                                            render: (value) => value ? dayjs(value).format('DD/MM/YYYY HH:mm') : '—'
                                        }
                                    ]}
                                />
                            )}
                        </div>
                    </div>

                    <Divider />

                    {/* Charges (booking-charges / hotel items) */}
                    <div>
                        <Title level={5} className="flex items-center gap-2">
                            <ShoppingOutlined className="text-violet-600 dark:text-violet-400" />
                            {t('admin.bookings.detail.chargesTitle')}
                        </Title>
                        {charges.length === 0 ? (
                            <Empty
                                image={Empty.PRESENTED_IMAGE_SIMPLE}
                                description={t('admin.bookings.detail.chargesEmpty')}
                                className="py-8 bg-gray-50 dark:bg-gray-800/50 rounded-xl"
                            />
                        ) : (
                            <>
                                <div className="rounded-xl border border-gray-200 dark:border-gray-700 overflow-hidden">
                                    <Table
                                        size="small"
                                        bordered
                                        pagination={false}
                                        rowKey="id"
                                        scroll={{ x: 'max-content' }}
                                        dataSource={charges}
                                        columns={[
                                            {
                                                title: t('admin.bookings.detail.chargesItemName'),
                                                key: 'name',
                                                width: 220,
                                                render: (_, row) => (
                                                    <span className="font-medium text-gray-900 dark:text-gray-100">
                                                        {row.hotelItem?.supplyItem?.name ?? '—'}
                                                    </span>
                                                )
                                            },
                                            {
                                                title: t('admin.bookings.detail.chargesItemType'),
                                                key: 'itemType',
                                                width: 100,
                                                render: (_, row) => row.hotelItem?.supplyItem?.itemType ?? '—'
                                            },
                                            {
                                                title: t('admin.bookings.detail.chargesUnit'),
                                                key: 'unit',
                                                width: 90,
                                                render: (_, row) => row.hotelItem?.supplyItem?.unit ?? '—'
                                            },
                                            {
                                                title: t('admin.bookings.detail.chargesQuantity'),
                                                key: 'quantity',
                                                width: 90,
                                                align: 'right',
                                                render: (_, row) => Number(row.quantity).toLocaleString('vi-VN')
                                            },
                                            {
                                                title: t('admin.bookings.detail.chargesUnitPrice'),
                                                key: 'unitPrice',
                                                width: 140,
                                                align: 'right',
                                                render: (_, row) => formatPrice(row.unitPrice)
                                            },
                                            {
                                                title: t('admin.bookings.detail.chargesAmount'),
                                                key: 'amount',
                                                width: 140,
                                                align: 'right',
                                                render: (_, row) => (
                                                    <span className="font-semibold text-gray-900 dark:text-gray-100">
                                                        {formatPrice(row.amount)}
                                                    </span>
                                                )
                                            },
                                            {
                                                title: t('admin.bookings.detail.chargesChargedAt'),
                                                key: 'chargedAt',
                                                width: 170,
                                                render: (_, row) =>
                                                    row.chargedAt ? dayjs(row.chargedAt).format('DD/MM/YYYY HH:mm') : '—'
                                            },
                                            ...(showChargeActions
                                                ? [
                                                    {
                                                        title: t('admin.bookings.detail.chargesActions'),
                                                        key: 'actions',
                                                        width: 120,
                                                        align: 'center',
                                                        fixed: 'right',
                                                        render: (_, row) => (
                                                            <Space size="small">
                                                                <Tooltip title={t('admin.bookings.detail.chargesEditQuantity')}>
                                                                    <Button
                                                                        type="text"
                                                                        size="small"
                                                                        icon={<EditOutlined />}
                                                                        onClick={() => openEditQuantity(row)}
                                                                        disabled={chargeActionLoading}
                                                                    />
                                                                </Tooltip>
                                                                <Popconfirm
                                                                    title={t('admin.bookings.detail.chargesDeleteConfirmTitle')}
                                                                    description={t('admin.bookings.detail.chargesDeleteConfirmDescription')}
                                                                    okText={t('admin.bookings.confirm.deleteOk')}
                                                                    cancelText={t('admin.bookings.confirm.deleteCancel')}
                                                                    okButtonProps={{ danger: true, loading: chargeActionLoading }}
                                                                    onConfirm={() => handleDeleteCharge(row)}
                                                                >
                                                                    <Tooltip title={t('admin.bookings.detail.chargesDeleteCharge')}>
                                                                        <Button
                                                                            type="text"
                                                                            size="small"
                                                                            danger
                                                                            icon={<DeleteOutlined />}
                                                                            disabled={chargeActionLoading}
                                                                        />
                                                                    </Tooltip>
                                                                </Popconfirm>
                                                            </Space>
                                                        )
                                                    }
                                                ]
                                                : [])
                                        ]}
                                    />
                                </div>
                                <div className="flex justify-end items-baseline gap-2 mt-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                                    <span className="text-sm text-gray-600 dark:text-gray-300">
                                        {t('admin.bookings.detail.chargesTotal')}
                                    </span>
                                    <span className="text-lg font-bold text-violet-600 dark:text-violet-400">
                                        {formatPrice(chargesTotal)}
                                    </span>
                                </div>
                            </>
                        )}
                    </div>
                </div>
            </Modal>

            <Modal
                title={t('admin.bookings.detail.chargesEditQuantityTitle')}
                open={quantityModalOpen}
                onCancel={() => {
                    setQuantityModalOpen(false)
                    setEditingCharge(null)
                }}
                onOk={handleSaveQuantity}
                confirmLoading={chargeActionLoading}
                okText={t('common.confirm')}
                cancelText={t('admin.bookings.detail.close')}
                destroyOnHidden
            >
                <div className="space-y-2 pt-1">
                    <div className="text-sm text-gray-600 dark:text-gray-300">
                        {editingCharge?.hotelItem?.name && (
                            <span className="font-medium text-gray-900 dark:text-gray-100">
                                {editingCharge.hotelItem.name}
                            </span>
                        )}
                    </div>
                    <InputNumber
                        className="w-full max-w-xs"
                        min={0}
                        step={1}
                        value={editQuantity}
                        onChange={(v) => setEditQuantity(Number(v) || 0)}
                    />
                </div>
            </Modal>
        </>
    )
}

export default BookingDetailModal
