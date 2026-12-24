import React, { useEffect } from 'react'
import { Modal, InputNumber, Button, Alert, Input, DatePicker, message } from 'antd'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import PaymentOptionTags from './PaymentOptionTags'

const formatPrice = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value)

const paymentMethodOptions = [
    { value: 'CASH', label: 'Tiền mặt', color: 'emerald' },
    { value: 'BANK_TRANSFER', label: 'Chuyển khoản', color: 'blue' },
    { value: 'VNPAY', label: 'VNPAY', color: 'purple' }
]

const paymentTypeOptions = [
    { value: 'CHARGE', label: 'Thu tiền', color: 'orange' },
    { value: 'REFUND', label: 'Hoàn tiền', color: 'red' }
]

const paymentSummaryStatusConfig = {
    UNPAID: { colorClass: 'text-gray-600', label: 'Chưa thanh toán' },
    PARTIALLY_PAID: { colorClass: 'text-blue-600', label: 'Thanh toán một phần' },
    PAID: { colorClass: 'text-emerald-600', label: 'Đã thanh toán' },
    OVERPAID: { colorClass: 'text-orange-600', label: 'Thanh toán dư' }
}

const RecordPaymentModal = ({ open, booking, loading, onCancel, onSubmit, getRemainingAmount }) => {
    const { t } = useTranslation()
    const [paymentAmount, setPaymentAmount] = React.useState(0)
    const [paymentMethod, setPaymentMethod] = React.useState('CASH')
    const [paymentType, setPaymentType] = React.useState('CHARGE')
    const [gatewayTransactionId, setGatewayTransactionId] = React.useState('')
    const [transactionRef, setTransactionRef] = React.useState('')
    const [paidAt, setPaidAt] = React.useState(dayjs())

    const resetState = React.useCallback(() => {
        setPaymentAmount(0)
        setPaymentMethod('CASH')
        setPaymentType('CHARGE')
        setGatewayTransactionId('')
        setTransactionRef('')
        setPaidAt(dayjs())
    }, [])

    const initialAmount = getRemainingAmount(booking || {})
    useEffect(() => {
        if (!open) {
            resetState()
            return
        }
        setPaymentAmount(initialAmount)
    }, [open, booking?.id, initialAmount, resetState])

    const paymentSummary = booking?.paymentSummary || {}
    const paidAmount = Number(paymentSummary.totalPaid || 0)
    const remainingAmount = Math.max(Number(paymentSummary.remaining ?? getRemainingAmount(booking || {})), 0)
    const paymentSummaryStatus = paymentSummary.paymentStatus || 'UNPAID'
    const paymentHistory = Array.isArray(paymentSummary.payments)
        ? paymentSummary.payments
        : (Array.isArray(booking?.payments) ? booking.payments : [])
    const paymentStatusConfig = paymentSummaryStatusConfig[paymentSummaryStatus] || paymentSummaryStatusConfig.UNPAID
    const isRefundType = paymentType === 'REFUND'
    const isVNPay = paymentMethod === 'VNPAY'
    const maxPaymentAmount = isRefundType
        ? Math.max(paidAmount, 0)
        : Math.max(getRemainingAmount(booking || {}), 0)

    useEffect(() => {
        if (!open) return
        if (paymentAmount > maxPaymentAmount) {
            setPaymentAmount(maxPaymentAmount)
        }
    }, [open, maxPaymentAmount, paymentAmount])

    const handleSubmit = async () => {
        if (!booking) return

        if (!Number(paymentAmount) || Number(paymentAmount) <= 0) {
            message.warning(t('admin.bookings.actions.paymentAmountInvalid', 'Vui lòng nhập số tiền hợp lệ'))
            return
        }

        if (Number(paymentAmount) > maxPaymentAmount) {
            message.warning(
                isRefundType
                    ? t('admin.bookings.actions.paymentRefundAmountExceeded', 'Số tiền hoàn không được vượt quá số tiền đã thanh toán')
                    : t('admin.bookings.actions.paymentAmountExceeded', 'Số tiền không được vượt quá công nợ còn lại')
            )
            return
        }

        if (paymentMethod === 'BANK_TRANSFER' && !gatewayTransactionId.trim()) {
            message.warning(t('admin.bookings.actions.gatewayTransactionIdRequired', 'Vui lòng nhập mã giao dịch cổng thanh toán'))
            return
        }

        await onSubmit({
            amount: Number(paymentAmount),
            method: paymentMethod,
            type: paymentType,
            gatewayTransactionId: paymentMethod === 'BANK_TRANSFER' ? gatewayTransactionId.trim() : null,
            transactionRef: paymentMethod === 'BANK_TRANSFER' ? transactionRef.trim() || null : null,
            paidAt: paidAt ? paidAt.toISOString() : null
        })
    }

    return (
        <Modal
            open={open}
            title={t('admin.bookings.actions.recordPaymentTitle', 'Ghi nhận thanh toán')}
            onCancel={onCancel}
            onOk={handleSubmit}
            confirmLoading={loading}
            okText={isVNPay ? t('admin.bookings.actions.payVNPay', 'Thanh toán VNPay') : t('admin.bookings.actions.confirmRecordPayment', 'Xác nhận')}
            cancelText={t('admin.bookings.detail.close')}
            width={720}
            okButtonProps={{ disabled: paymentAmount <= 0 || maxPaymentAmount <= 0 }}
        >
            <div className="space-y-4 pt-2">
                <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                        <div className="text-xs text-gray-500">{t('admin.bookings.table.totalPrice', 'Tổng tiền')}</div>
                        <div className="font-semibold text-gray-900 dark:text-gray-100">
                            {formatPrice(booking?.totalPrice || 0)}
                        </div>
                    </div>
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                        <div className="text-xs text-gray-500">{t('admin.bookings.table.paymentAmount', 'Đã thanh toán')}</div>
                        <div className="font-semibold text-emerald-600 dark:text-emerald-400">
                            {formatPrice(paidAmount)}
                        </div>
                    </div>
                    <div className="rounded-lg border border-orange-200 bg-orange-50/70 dark:bg-orange-900/20 dark:border-orange-700 p-3">
                        <div className="text-xs text-gray-500">{t('admin.bookings.actions.remainingAmount', 'Số tiền còn lại')}</div>
                        <div className="font-bold text-orange-600 dark:text-orange-300">
                            {formatPrice(remainingAmount)}
                        </div>
                        <div className={`text-xs mt-1 ${paymentStatusConfig.colorClass}`}>
                            {t(`admin.bookings.paymentStatus.${paymentSummaryStatus}`, paymentStatusConfig.label)}
                        </div>
                    </div>
                </div>

                <div>
                    <div className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                        {t('admin.bookings.actions.paymentAmount', 'Số tiền thanh toán')}
                    </div>
                    <InputNumber
                        className="w-full"
                        min={0}
                        max={maxPaymentAmount}
                        value={paymentAmount}
                        onChange={(value) => setPaymentAmount(Number(value) || 0)}
                        formatter={(value) =>
                            new Intl.NumberFormat('vi-VN').format(Number(value || 0))
                        }
                        parser={(value) => String(value || '').replace(/[^\d]/g, '')}
                    />
                    <div className="mt-2 flex gap-2">
                        <Button size="small" onClick={() => setPaymentAmount(Math.floor(maxPaymentAmount / 2))}>
                            50%
                        </Button>
                        <Button size="small" type="primary" ghost onClick={() => setPaymentAmount(maxPaymentAmount)}>
                            100%
                        </Button>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                    <div>
                        <div className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                            {t('admin.bookings.actions.paymentMethod', 'Phương thức')}
                        </div>
                        <PaymentOptionTags
                            value={paymentMethod}
                            onChange={setPaymentMethod}
                            options={paymentMethodOptions.filter(opt => !isRefundType || opt.value !== 'VNPAY').map((opt) => ({
                                ...opt,
                                label: t(`admin.bookings.actions.paymentMethod${opt.value}`, opt.label)
                            }))}
                        />
                    </div>
                    <div>
                        <div className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                            {t('admin.bookings.actions.paymentType', 'Loại giao dịch')}
                        </div>
                        <PaymentOptionTags
                            value={paymentType}
                            onChange={value => {
                                if (value === 'REFUND' && isVNPay) setPaymentMethod('CASH')
                                setPaymentType(value)
                                setPaymentAmount(value === 'REFUND' ? paidAmount : remainingAmount)
                            }}
                            options={paymentTypeOptions.map((opt) => ({
                                ...opt,
                                label: t(`admin.bookings.actions.paymentType${opt.value}`, opt.label)
                            }))}
                        />
                    </div>
                    {isVNPay ? (
                        <Alert className="md:col-span-2" type="info" showIcon
                            message={t('admin.bookings.actions.vnPayHint', 'Bạn sẽ được chuyển đến VNPay. Công nợ chỉ thay đổi khi VNPay xác nhận thanh toán thành công.')} />
                    ) : <div>
                        <div className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                            {t('admin.bookings.actions.paidAt', 'Thời điểm thanh toán')}
                        </div>
                        <DatePicker
                            className="w-full"
                            showTime
                            value={paidAt}
                            onChange={(value) => setPaidAt(value)}
                            placeholder={t('admin.bookings.actions.paidAtPlaceholder', 'Thời điểm thanh toán')}
                        />
                    </div>}
                </div>

                {paymentMethod === 'BANK_TRANSFER' && (
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                        <div>
                            <div className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                                {t('admin.bookings.actions.gatewayTransactionId', 'Mã giao dịch gateway')}
                            </div>
                            <Input
                                value={gatewayTransactionId}
                                onChange={(e) => setGatewayTransactionId(e.target.value)}
                                placeholder={t('admin.bookings.actions.gatewayTransactionIdPlaceholder', 'Nhập mã giao dịch từ cổng thanh toán')}
                                maxLength={100}
                            />
                        </div>
                        <div>
                            <div className="mb-1 text-sm font-medium text-gray-700 dark:text-gray-200">
                                {t('admin.bookings.actions.transactionRef', 'Mã tham chiếu giao dịch')}
                            </div>
                            <Input
                                value={transactionRef}
                                onChange={(e) => setTransactionRef(e.target.value)}
                                placeholder={t('admin.bookings.actions.transactionRefPlaceholder', 'Nhập transaction ref (unique)')}
                                maxLength={100}
                            />
                        </div>
                    </div>
                )}

                <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3">
                    <div className="text-sm font-medium text-gray-700 dark:text-gray-200 mb-2">
                        {t('admin.bookings.actions.paymentHistory', 'Lịch sử thanh toán')}
                    </div>
                    {paymentHistory.length === 0 ? (
                        <div className="text-sm text-gray-500 dark:text-gray-400">
                            {t('admin.bookings.actions.noPaymentHistory', 'Chưa có giao dịch thanh toán nào')}
                        </div>
                    ) : (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                            {paymentHistory.map((item) => (
                                <div key={item.id} className="rounded-md border border-gray-200 dark:border-gray-700 p-2">
                                    <div className="flex items-center justify-between gap-2">
                                        <span className="font-semibold text-gray-900 dark:text-gray-100">
                                            {formatPrice(item.amount)}
                                        </span>
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                            {item.paidAt ? dayjs(item.paidAt).format('DD/MM/YYYY HH:mm') : '—'}
                                        </span>
                                    </div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                        {item.method} • {item.type} • {item.status}
                                        {item.transactionRef ? ` • ${item.transactionRef}` : ''}
                                    </div>
                                </div>
                            ))}
                        </div>
                    )}
                </div>
            </div>
        </Modal>
    )
}

export default RecordPaymentModal
