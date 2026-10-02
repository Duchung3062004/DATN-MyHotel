import React from 'react'
import { Table, Space, Button, Tooltip, Popconfirm, Tag, Badge, Modal, InputNumber, Checkbox, Empty, message } from 'antd'
import { useTranslation } from 'react-i18next'
import { EyeOutlined, EditOutlined, DeleteOutlined, UserOutlined, HomeOutlined, PhoneOutlined, CheckCircleOutlined, DollarOutlined, ShoppingCartOutlined, StopOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { IoIosLogIn } from "react-icons/io";
import { IoIosLogOut } from "react-icons/io";
import { MdOutlinePending } from 'react-icons/md'
import { useGetHotelItems } from '../hooks'
import RecordPaymentModal from './RecordPaymentModal'


const formatPrice = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

const renderVoucherDiscount = (voucher) => {
    if (!voucher) return null
    if (voucher.discountType === 'PERCENT') {
        return `${voucher.discountValue}%`
    }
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

const BookingTable = ({ bookings, loading, onViewDetail, onEdit, onQuickConfirm, onRecordPayment, onCreateOrder, actionLoading, pagination, onPageChange }) => {
    const { t } = useTranslation()
    const [paymentModalOpen, setPaymentModalOpen] = React.useState(false)
    const [paymentBooking, setPaymentBooking] = React.useState(null)

    const [orderModalOpen, setOrderModalOpen] = React.useState(false)
    const [orderBooking, setOrderBooking] = React.useState(null)
    const [selectedOrderItems, setSelectedOrderItems] = React.useState({})

    const { data: hotelItems, isLoading: isLoadingHotelItems } = useGetHotelItems(
        orderBooking?.room?.hotelId || orderBooking?.room?.hotel?.id
    )
    console.log('hotelItems', hotelItems)
    /** API hotel-items trả về `id`; giữ fallback `hotelItemId` nếu có */
    const getHotelItemRowId = (item) => item?.id ?? item?.hotelItemId

    const getRentalDays = (record) => {
        const start = dayjs(record?.checkinDate)
        const end = dayjs(record?.checkoutDate)
        if (!start.isValid() || !end.isValid()) return 0
        return Math.max(end.diff(start, 'day'), 0)
    }

    const getPaymentSummary = (record) => {
        const fallbackTotal = Number(record?.totalPrice || 0)
        const summary = record?.paymentSummary || {}
        const totalPrice = Number(summary.totalPrice ?? fallbackTotal)
        const totalPaid = Number(summary.totalPaid || 0)
        const remaining = Number(summary.remaining ?? (totalPrice - totalPaid))
        const paymentStatus = summary.paymentStatus || (remaining <= 0 ? 'PAID' : totalPaid > 0 ? 'PARTIALLY_PAID' : 'UNPAID')
        const payments = Array.isArray(summary.payments) ? summary.payments : (Array.isArray(record?.payments) ? record.payments : [])
        return { totalPrice, totalPaid, remaining, paymentStatus, payments }
    }

    const getRemainingAmount = (record) => {
        return Math.max(getPaymentSummary(record).remaining, 0)
    }

    const handleOpenPayment = (record) => {
        setPaymentBooking(record)
        setPaymentModalOpen(true)
    }

    const handleSubmitPayment = async (payload) => {
        if (!paymentBooking) return
        await onRecordPayment(paymentBooking, payload)
        setPaymentModalOpen(false)
        setPaymentBooking(null)
    }

    const handleOpenOrder = async (record) => {
        setOrderBooking(record)
        setOrderModalOpen(true)
        setSelectedOrderItems({})
    }

    const updateOrderSelection = (itemId, partial) => {
        setSelectedOrderItems((prev) => {
            const current = prev[itemId] || { checked: false, quantity: 1 }
            return {
                ...prev,
                [itemId]: { ...current, ...partial }
            }
        })
    }

    const handleSubmitOrder = async () => {
        if (!orderBooking) return
        const entries = Object.entries(selectedOrderItems).filter(
            ([, value]) => value.checked && Number(value.quantity) > 0
        )

        if (!entries.length) {
            message.warning(t('admin.bookings.actions.selectOrderItemRequired', 'Vui lòng chọn ít nhất 1 món'))
            return
        }

        const items = []
        for (const [hotelItemId, value] of entries) {
            const hotelItem = hotelItems?.items?.find((h) => getHotelItemRowId(h) === hotelItemId)
            const row = {
                hotelItemId,
                quantity: Number(value.quantity)
            }
            if (hotelItem?.supplyItem?.itemType === 'PRODUCT') {
                if (!hotelItem?.supplyItemId) {
                    message.error(t('admin.bookings.actions.productSupplyItemMissing'))
                    return
                }
                row.supplyItemId = hotelItem.supplyItemId
            }
            items.push(row)
        }

        await onCreateOrder({ booking: orderBooking, items })
        setOrderModalOpen(false)
        setOrderBooking(null)
        setSelectedOrderItems({})
    }

    const getQuickFlowConfigs = (status) => {
        if (status === 'PENDING') {
            return [
                {
                    key: 'pending-to-confirmed',
                    nextStatus: 'CONFIRMED',
                    label: t('admin.bookings.actions.quickFlow.pendingToConfirmed'),
                    icon: <CheckCircleOutlined />,
                    color: 'green',
                    onclick: (record) => onQuickConfirm(record, 'CONFIRMED')
                },
                {
                    key: 'pending-to-cancelled',
                    nextStatus: 'CANCELLED',
                    label: t('admin.bookings.actions.quickFlow.pendingToCancelled'),
                    icon: <StopOutlined />,
                    color: 'danger',
                    confirmBefore: true,
                    onclick: (record) => onQuickConfirm(record, 'CANCELLED')
                },
                {
                    key: 'edit',
                    label: t('admin.bookings.detail.edit'),
                    icon: <EditOutlined />,
                    color: 'orange',
                    onclick: (record) => onEdit(record)
                }
            ]
        }
        if (status === 'CONFIRMED') {
            return [
                {
                    key: 'confirmed-to-checked-in',
                    nextStatus: 'CHECKED_IN',
                    label: t('admin.bookings.actions.quickFlow.confirmedToCheckedIn'),
                    icon: <IoIosLogIn />,
                    color: 'cyan',
                    onclick: (record) => onQuickConfirm(record, 'CHECKED_IN')
                },
                {
                    key: 'confirmed-to-cancelled',
                    nextStatus: 'CANCELLED',
                    label: t('admin.bookings.actions.quickFlow.confirmedToCancelled'),
                    icon: <StopOutlined />,
                    color: 'danger',
                    confirmBefore: true,
                    onclick: (record) => onQuickConfirm(record, 'CANCELLED')
                },
                // {
                //     key: 'recordPayment',
                //     label: t('admin.bookings.actions.recordPayment'),
                //     icon: <DollarOutlined />,
                //     color: 'purple',
                //     onclick: (record) => handleOpenPayment(record)
                // }
            ]
        }
        if (status === 'CHECKED_IN') {
            return [
                {
                    key: 'recordPayment',
                    label: t('admin.bookings.actions.recordPayment'),
                    icon: <DollarOutlined />,
                    color: 'purple',
                    onclick: (record) => handleOpenPayment(record)
                },
                {
                    key: 'addOrder',
                    label: t('admin.bookings.actions.addOrder'),
                    icon: <ShoppingCartOutlined />,
                    color: 'pink',
                    onclick: (record) => handleOpenOrder(record)
                },
                {
                    key: 'checked-in-to-checked-out',
                    nextStatus: 'CHECKED_OUT',
                    label: t('admin.bookings.actions.quickFlow.checkedInToCheckedOut'),
                    icon: <IoIosLogOut />,
                    color: 'default',
                    onclick: (record) => onQuickConfirm(record, 'CHECKED_OUT'),
                    isDisabled: (record) => getRemainingAmount(record) > 0,
                    disabledTooltip: t('admin.bookings.actions.checkoutRequiresFullPayment')
                }
            ]
        }
        if (status === 'CHECKED_OUT') {
            return [
                {
                    key: 'return-to-pending',
                    label: t('admin.bookings.actions.pending'),
                    icon: <MdOutlinePending />,
                    color: 'cyan',
                    onclick: (record) => onQuickConfirm(record, 'PENDING')
                }
            ]
        }
        return []
    }

    const renderQuickFlowButton = (record, flow) => {
        const isDisabledByRule = typeof flow.isDisabled === 'function' ? flow.isDisabled(record) : false
        const isBtnDisabled = isDisabledByRule || actionLoading
        const tooltipTitle =
            isDisabledByRule && flow.disabledTooltip ? flow.disabledTooltip : flow.label

        const button = (
            <Button
                variant="solid"
                color={flow.color}
                size="small"
                icon={flow.icon}
                onClick={
                    flow.confirmBefore || isBtnDisabled
                        ? undefined
                        : () => flow.onclick(record)
                }
                loading={actionLoading}
                disabled={isBtnDisabled}
            />
        )

        const wrappedForTooltip = isDisabledByRule ? (
            <span className="inline-block">{button}</span>
        ) : (
            button
        )

        return (
            <Tooltip key={flow.key} title={tooltipTitle}>
                {flow.confirmBefore ? (
                    <Popconfirm
                        title={t('admin.bookings.confirm.quickStatusTitle')}
                        description={t('admin.bookings.confirm.quickStatusDescription')}
                        okText={t('admin.bookings.confirm.deleteOk')}
                        cancelText={t('admin.bookings.confirm.deleteCancel')}
                        onConfirm={() => {
                            if (isBtnDisabled) return
                            flow.onclick(record)
                        }}
                    >
                        <span className="inline-block">{button}</span>
                    </Popconfirm>
                ) : (
                    wrappedForTooltip
                )}
            </Tooltip>
        )
    }

    const columns = [
        {
            title: t('admin.bookings.table.customer'),
            key: 'customer',
            width: 160,
            render: (_, record) => (
                <div className="flex items-center gap-2.5">
                    {/* <div className="w-9 h-9 bg-blue-100 dark:bg-blue-900/30 rounded-full flex items-center justify-center shrink-0">
                        <UserOutlined className="text-blue-600 text-sm" />
                    </div> */}
                    <div className="min-w-0">
                        <div className="font-semibold text-gray-900 dark:text-white truncate">
                            {record.customer?.fullName || '—'}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400 flex items-center gap-1">
                            <PhoneOutlined className="text-[10px]" />
                            {record.customer?.phone || '—'}
                        </div>
                    </div>
                </div>
            )
        },
        {
            title: t('admin.bookings.table.room'),
            key: 'room',
            width: 180,
            render: (_, record) => (
                <div>
                    <div className="flex items-center gap-1.5">
                        <HomeOutlined className="text-indigo-500 text-xs" />
                        <span className="font-medium text-gray-800 dark:text-gray-200">
                            {record.room?.hotel?.name || '—'}
                        </span>
                    </div>
                    <div className="text-sm text-gray-500 dark:text-gray-400 mt-0.5">
                        {t('admin.bookings.table.room')} {record.room?.number} — {record.room?.type?.name}
                    </div>
                </div>
            )
        },
        {
            title: t('admin.bookings.table.dates'),
            key: 'dates',
            width: 150,
            render: (_, record) => (
                <div className="text-sm">
                    <div className="flex items-center gap-2">
                        <span className="text-green-600 font-medium">{dayjs(record.checkinDate).format('DD/MM/YYYY')}</span>
                    </div>
                    <div className="text-gray-400 text-xs my-0.5">↓ {getRentalDays(record)} {t('admin.bookings.table.rentalDays').toLowerCase()}</div>
                    <div className="flex items-center gap-2">
                        <span className="text-red-500 font-medium">{dayjs(record.checkoutDate).format('DD/MM/YYYY')}</span>
                    </div>
                </div>
            )
        },
        {
            title: t('admin.bookings.table.totalPrice'),
            key: 'totalPrice',
            width: 120,
            sorter: (a, b) => parseFloat(a.totalPrice) - parseFloat(b.totalPrice),
            render: (_, record) => (
                <div>
                    <div className="font-bold text-gray-900 dark:text-white">
                        {formatPrice(record.totalPrice)}
                    </div>
                    {parseFloat(record.discountAmount) > 0 && (
                        <div className="text-xs text-green-600">
                            -{formatPrice(record.discountAmount)}
                        </div>
                    )}
                </div>
            )
        },
        {
            title: t('admin.bookings.table.paymentAmount', 'Đã thanh toán'),
            key: 'paymentAmount',
            width: 120,
            render: (_, record) => {
                const paymentSummary = getPaymentSummary(record)
                const paid = paymentSummary.totalPaid
                const remaining = Math.max(paymentSummary.remaining, 0)
                const paymentConfig = paymentSummaryStatusConfig[paymentSummary.paymentStatus] || paymentSummaryStatusConfig.UNPAID

                return (
                    <div>
                        <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {formatPrice(paid)}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                            {t('admin.bookings.table.remainingAmount', 'Còn lại')}: {formatPrice(remaining)}
                        </div>
                        <Tag color={paymentConfig.color} className="mt-1 text-[10px] m-0">
                            {t(`admin.bookings.paymentStatus.${paymentSummary.paymentStatus}`, paymentConfig.label)}
                        </Tag>
                    </div>
                )
            }
        },
        {
            title: t('admin.bookings.table.roomAmount'),
            key: 'roomAmount',
            width: 120,
            align: 'right',
            render: (_, record) => (
                <span className="text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatPrice(record.roomSubtotal)}
                </span>
            )
        },
        {
            title: t('admin.bookings.table.extraAmount'),
            key: 'extraAmount',
            width: 120,
            align: 'right',
            render: (_, record) => (
                <span className="text-gray-900 dark:text-gray-100 tabular-nums">
                    {formatPrice(record.extraAmount)}
                </span>
            )
        },
        {
            title: t('admin.bookings.table.voucher'),
            key: 'voucher',
            width: 120,
            render: (_, record) => {
                const voucher = record.voucher
                if (!voucher && !record.voucherId) {
                    return <span className="text-xs text-gray-400 dark:text-gray-500">{t('admin.bookings.detail.noVoucher')}</span>
                }

                if (!voucher && record.voucherId) {
                    return <Tag color="purple" className="font-medium">{record.voucherId.slice(0, 8)}...</Tag>
                }

                return (
                    <div className="flex flex-col gap-1">
                        <Tag color="purple" className="w-fit m-0 font-medium">{voucher.code}</Tag>
                        <div className="text-xs text-gray-600 dark:text-gray-300 truncate max-w-[160px]">{voucher.name}</div>
                        <div className="text-xs text-green-600 dark:text-green-400 font-medium">
                            -{renderVoucherDiscount(voucher)}
                        </div>
                    </div>
                )
            }
        },
        {
            title: t('admin.bookings.table.status'),
            key: 'status',
            width: 140,
            // align: 'center',
            filters: [
                { text: t('admin.bookings.status.PENDING'), value: 'PENDING' },
                { text: t('admin.bookings.status.CONFIRMED'), value: 'CONFIRMED' },
                { text: t('admin.bookings.status.CANCELLED'), value: 'CANCELLED' }
            ],
            onFilter: (value, record) => record.status === value,
            render: (_, record) => {
                const config = statusConfig[record.status] || statusConfig.PENDING
                return (
                    <Badge status={config.badgeStatus} text={
                        <Tag color={config.color} className="font-medium">
                            {t(`admin.bookings.status.${record.status}`)}
                        </Tag>
                    } />
                )
            }
        },
        {
            title: t('admin.bookings.table.bookingDate'),
            key: 'bookingDate',
            width: 100,
            render: (_, record) => (
                <span className="text-sm text-gray-500 dark:text-gray-400">
                    {dayjs(record.createdAt).format('DD/MM/YYYY')}
                </span>
            )
        },
        {
            title: t('admin.bookings.table.actions'),
            key: 'actions',
            width: 100,
            fixed: 'right',
            render: (_, record) => (
                <Space className='grid! grid-cols-3! gap-2!'>
                    <Tooltip title={t('admin.bookings.detail.title')}>
                        <Button
                            variant='solid'
                            color='primary'
                            size='small'
                            icon={<EyeOutlined />}
                            onClick={() => onViewDetail(record)}
                        />
                    </Tooltip>
                    {getQuickFlowConfigs(record.status).map((flow) => renderQuickFlowButton(record, flow))}
                </Space>
            )
        }
    ]

    return (
        <>
            <Table
                columns={columns}
                dataSource={bookings}
                rowKey="id"
                loading={loading}
                scroll={{ x: 1600 }}
                pagination={{
                    current: pagination?.currentPage || 1,
                    total: pagination?.totalItems || bookings.length,
                    pageSize: pagination?.itemsPerPage || 10,
                    showSizeChanger: true,
                    showQuickJumper: true,
                    pageSizeOptions: ['10', '20', '50'],
                    onChange: onPageChange,
                }}
            />

            <RecordPaymentModal
                open={paymentModalOpen}
                booking={paymentBooking}
                loading={actionLoading}
                getRemainingAmount={getRemainingAmount}
                onCancel={() => {
                    setPaymentModalOpen(false)
                    setPaymentBooking(null)
                }}
                onSubmit={handleSubmitPayment}
            />

            <Modal
                open={orderModalOpen}
                title={t('admin.bookings.actions.addOrderTitle', 'Thêm order cho booking')}
                onCancel={() => {
                    setOrderModalOpen(false)
                    setOrderBooking(null)
                    setSelectedOrderItems({})
                }}
                onOk={handleSubmitOrder}
                confirmLoading={actionLoading}
                okText={t('admin.bookings.actions.confirmAddOrder', 'Lưu order')}
                cancelText={t('admin.bookings.detail.close')}
                width={1000}
                styles={{ body: { maxHeight: 'none' } }}
            >
                {isLoadingHotelItems ? (
                    <div className="py-8 text-center text-gray-500">{t('admin.bookings.actions.loadingOrderItems', 'Đang tải danh sách món...')}</div>
                ) : hotelItems?.items?.length === 0 ? (
                    <Empty description={t('admin.bookings.actions.noOrderItems', 'Không có món khả dụng')} />
                ) : (
                    <div className={`grid gap-3 ${hotelItems?.items?.length > 8 ? 'grid-cols-1 lg:grid-cols-2' : 'grid-cols-1'}`}>
                        {hotelItems?.items?.map((item) => {
                            const rowId = getHotelItemRowId(item)
                            const selected = selectedOrderItems[rowId] || { checked: false, quantity: 1 }
                            return (
                                <div
                                    key={rowId}
                                    className={`rounded-xl border p-3 ${selected.checked
                                        ? 'border-blue-400 bg-blue-50/70 dark:bg-blue-900/20 dark:border-blue-700'
                                        : 'border-gray-200 dark:border-gray-700'
                                        }`}
                                >
                                    <div className="flex items-center justify-between gap-3">
                                        <Checkbox
                                            checked={selected.checked}
                                            onChange={(e) => updateOrderSelection(rowId, { checked: e.target.checked })}
                                        >
                                            <div>
                                                <div className="font-medium text-gray-900 dark:text-gray-100">{item.supplyItem?.name}</div>
                                                <div className="text-xs text-gray-500 dark:text-gray-400">
                                                    {item.itemType} • {formatPrice(item.sellPrice)}
                                                </div>
                                            </div>
                                        </Checkbox>
                                        <InputNumber
                                            min={1}
                                            value={selected.quantity}
                                            disabled={!selected.checked}
                                            onChange={(value) => updateOrderSelection(rowId, { quantity: Number(value) || 1 })}
                                        />
                                    </div>
                                </div>
                            )
                        })}
                    </div>
                )}
            </Modal>
        </>
    )
}

export default BookingTable
