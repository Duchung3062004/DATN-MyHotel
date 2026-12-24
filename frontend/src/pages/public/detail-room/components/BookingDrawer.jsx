import React, { useState, useMemo } from 'react'
import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { useNavigate } from 'react-router-dom'
import { Button, DatePicker, Drawer, Form, Input, Typography, Divider, Tag, Empty, Spin } from 'antd'
import { CalendarOutlined, GiftOutlined, CheckCircleOutlined, PercentageOutlined, DollarOutlined, InfoCircleOutlined } from '@ant-design/icons'
import { selectUser, selectIsAuthenticated } from '@store/slices/authSlice'
import { FaBed, FaUserFriends, FaHotel } from 'react-icons/fa'
import { MdOutlineBalcony } from 'react-icons/md'
import { toast } from 'react-toastify'
import { useCreateBookingMutation, useVouchersSelectQuery } from '../hooks'
import { ROUTES } from '@constants'
import {
    hasBookingConflict, isBookingConflictError, isBookingDateDisabled,
    roomSearchParams, toBookingISO, toPickerDate
} from '@utils/bookingAvailability'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

const BookingDrawer = ({ open, onClose, room, searchDates, checking, scheduleError, onRetry }) => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [form] = Form.useForm()
    const user = useSelector(selectUser)
    const isAuthenticated = useSelector(selectIsAuthenticated)

    const createBookingMutation = useCreateBookingMutation()

    const [selectedVoucher, setSelectedVoucher] = useState(null)
    const [rejectedRange, setRejectedRange] = useState(false)
    const dateRange = Form.useWatch('dateRange', form)
    const { checkinDate, checkoutDate } = roomSearchParams({
        checkIn: searchDates?.checkIn, checkOut: searchDates?.checkOut
    })
    const initialDates = checkinDate ? [toPickerDate(checkinDate), toPickerDate(checkoutDate)] : undefined
    const today = toPickerDate(new Date())

    const pricePerNight = Number(room?.type?.pricePerNight) || 0
    const hotelId = room?.hotelId ?? room?.hotel?.id

    const { data: vouchersRaw = [], isLoading: vouchersLoading, isError: vouchersError } = useVouchersSelectQuery({ hotelId, userId: user?.id, enabled: open })
    const vouchers = useMemo(() => {
        const list = Array.isArray(vouchersRaw) ? vouchersRaw : []
        return list.filter((v) => v && v.isActive !== false && v.appliesTo !== 'EXTRA')
    }, [vouchersRaw])

    const formatPrice = (price) => {
        const num = Number(price)
        if (!Number.isFinite(num)) return t('unit.detail.negotiable')
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(num)
    }

    const rentalDays = useMemo(() => {
        if (!dateRange || !dateRange[0] || !dateRange[1]) return 0
        return dateRange[1].diff(dateRange[0], 'day')
    }, [dateRange])

    const roomAmount = useMemo(() => {
        return rentalDays * pricePerNight
    }, [rentalDays, pricePerNight])

    const discountAmount = useMemo(() => {
        if (!selectedVoucher || roomAmount <= 0) return 0

        const minOrder = Number(selectedVoucher.minOrderAmount) || 0
        if (roomAmount < minOrder) return 0

        if (selectedVoucher.discountType === 'PERCENT') {
            const percent = Number(selectedVoucher.discountValue) || 0
            const discount = (roomAmount * percent) / 100
            const maxDiscount = Number(selectedVoucher.maxDiscount) || Infinity
            return Math.min(roomAmount, Math.round(Math.min(discount, maxDiscount)))
        } else {
            return Math.min(roomAmount, Math.round(Number(selectedVoucher.discountValue) || 0))
        }
    }, [selectedVoucher, roomAmount])

    const totalPrice = useMemo(() => {
        return Math.max(0, roomAmount - discountAmount)
    }, [roomAmount, discountAmount])

    const conflict = rejectedRange || hasBookingConflict(room.bookings, dateRange?.[0], dateRange?.[1])
    const scheduleUnavailable = scheduleError || !Array.isArray(room.bookings)
    const locked = room.status !== 'AVAILABLE'
    const invalidRange = rentalDays <= 0 || dateRange?.[0]?.isBefore(today, 'day')
    const invalidVoucher = selectedVoucher && roomAmount < Number(selectedVoucher.minOrderAmount || 0)
    const canBook = !checking && !scheduleUnavailable && !locked && !conflict && !invalidRange && !invalidVoucher
    const availability = checking ? 'checking' : scheduleUnavailable || locked || conflict ? 'unavailable'
        : canBook ? 'availableForDates' : 'selectDates'

    const handleSelectVoucher = (voucher) => {
        if (selectedVoucher?.id === voucher.id) {
            setSelectedVoucher(null)
        } else {
            setSelectedVoucher(voucher)
        }
    }

    const handleSubmit = async ({ dateRange: dates, note }) => {
        if (!user?.id) {
            toast.error(t('unit.booking.loginRequired'))
            return
        }

        if (!canBook || createBookingMutation.isPending) return
        const bookingData = {
            roomId: room.id,
            customerId: user.id,
            checkinDate: toBookingISO(dates[0]),
            checkoutDate: toBookingISO(dates[1]),
            voucherId: selectedVoucher?.id || null,
            note: note || null,
            status: 'PENDING'
        }

        try {
            const response = await createBookingMutation.mutateAsync(bookingData)
            toast.success(t('unit.booking.success'))
            onClose()
            // Reset form state
            form.resetFields()
            setSelectedVoucher(null)
            // Move user directly to payment step after booking is confirmed
            const createdBooking = response?.data?.booking || response?.data || response?.booking || {}
            const balance = Number(createdBooking.paymentSummary?.remaining ?? createdBooking.totalPrice ?? totalPrice)
            if (balance <= 0) {
                navigate('/my-bookings/view/' + createdBooking.id)
                return
            }

            navigate(ROUTES.PAYMENT_PAGE, {
                state: {
                    bookingId: createdBooking?.id,
                    amount: balance,
                    roomAmount: Number(createdBooking.roomSubtotal ?? roomAmount),
                    discountAmount: Number(createdBooking.discountAmount ?? discountAmount),
                    rentalDays: Number(rentalDays) || 0,
                    voucherCode: selectedVoucher?.code || null,
                    roomName: `${room?.type?.name || t('unit.card.defaultType')} - ${room?.number || '--'}`,
                    checkIn: dateRange?.[0]?.format('YYYY-MM-DD'),
                    checkOut: dateRange?.[1]?.format('YYYY-MM-DD')
                }
            })
        } catch (error) {
            if (isBookingConflictError(error)) {
                setRejectedRange(true)
                toast.error(t('unit.booking.dateConflict'))
            } else {
                toast.error(error?.response?.data?.message || t('unit.booking.error'))
            }
        }
    }

    const disabledDate = (current, info) =>
        current.isBefore(today, 'day') || isBookingDateDisabled(current, info, room.bookings)

    return (
        <Drawer
            title={null}
            open={open}
            onClose={onClose}
            width={650}
            destroyOnHidden
            afterOpenChange={visible => {
                if (!visible) {
                    setSelectedVoucher(null)
                    setRejectedRange(false)
                }
            }}
            className="booking-drawer"
            styles={{
                body: { padding: 0 },
                header: { display: 'none' }
            }}
        >
            <div className="h-full flex flex-col bg-gray-50 dark:bg-gray-900">
                {/* Header */}
                <div className="bg-linear-to-r from-blue-600 via-blue-500 to-indigo-600 p-6 text-white relative overflow-hidden">
                    <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-1/2 translate-x-1/2"></div>
                    <div className="absolute bottom-0 left-0 w-24 h-24 bg-white/10 rounded-full translate-y-1/2 -translate-x-1/2"></div>

                    <div className="relative z-10">
                        <div className="flex items-center gap-3 mb-4">
                            <div className="w-12 h-12 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                                <FaHotel className="text-2xl" />
                            </div>
                            <div>
                                <Title level={4} className="text-white! mb-0!">
                                    {t('unit.booking.title')}
                                </Title>
                                <Text className="text-blue-100 text-sm">
                                    {room?.hotel?.name}
                                </Text>
                            </div>
                        </div>

                        <div className="bg-white/10 backdrop-blur-sm rounded-xl p-4">
                            <div className="flex items-center justify-between mb-3">
                                <Text className="text-blue-100">
                                    {t('unit.card.title', {
                                        type: room?.type?.name || t('unit.card.defaultType'),
                                        number: room?.number || '--'
                                    })}
                                </Text>
                                <Tag color={canBook ? 'success' : availability === 'unavailable' ? 'error' : 'default'} className="border-0">
                                    {t(`unit.booking.${availability}`)}
                                </Tag>
                            </div>

                            <div className="grid grid-cols-4 gap-2 text-center">
                                <div className="bg-white/10 rounded-lg p-2">
                                    <FaBed className="mx-auto mb-1" />
                                    <div className="text-xs text-blue-100">{t('unit.features.bedSingle')}</div>
                                    <div className="font-semibold">{room?.bedSingle ?? 0}</div>
                                </div>
                                <div className="bg-white/10 rounded-lg p-2">
                                    <FaBed className="mx-auto mb-1" />
                                    <div className="text-xs text-blue-100">{t('unit.features.bedDouble')}</div>
                                    <div className="font-semibold">{room?.bedDouble ?? 0}</div>
                                </div>
                                <div className="bg-white/10 rounded-lg p-2">
                                    <FaUserFriends className="mx-auto mb-1" />
                                    <div className="text-xs text-blue-100">{t('unit.features.capacity')}</div>
                                    <div className="font-semibold">{room?.capacity ?? 0}</div>
                                </div>
                                <div className="bg-white/10 rounded-lg p-2">
                                    <MdOutlineBalcony className="mx-auto mb-1" />
                                    <div className="text-xs text-blue-100">{t('unit.features.balcony')}</div>
                                    <div className="font-semibold">{room?.hasBalcony ? '✓' : '✗'}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Content */}
                <div className="flex-1 overflow-y-auto p-6">
                    <Form form={form} layout="vertical" onFinish={handleSubmit} className="space-y-4"
                        initialValues={{ dateRange: initialDates }} clearOnDestroy>
                        {/* Date Range Picker */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-2 mb-3">
                                <CalendarOutlined className="text-blue-500 text-lg" />
                                <Text strong className="text-gray-800 dark:text-gray-200">
                                    {t('unit.booking.selectDates')}
                                </Text>
                            </div>
                            <Form.Item
                                name="dateRange"
                                rules={[
                                    { required: true, message: t('unit.booking.dateRangeRequired') },
                                    {
                                        validator: (_, dates) => {
                                            if (!dates) return Promise.resolve()
                                            if (!dates[1].isAfter(dates[0], 'day') || dates[0].isBefore(today, 'day')) {
                                                return Promise.reject(new Error(t('unit.booking.invalidDateRange')))
                                            }
                                            if (hasBookingConflict(room.bookings, dates[0], dates[1])) {
                                                return Promise.reject(new Error(t('unit.booking.dateConflict')))
                                            }
                                            return Promise.resolve()
                                        }
                                    }
                                ]}
                                className="mb-0"
                            >
                                <RangePicker
                                    className="w-full h-12 rounded-xl"
                                    placeholder={[t('unit.booking.checkInPlaceholder'), t('unit.booking.checkOutPlaceholder')]}
                                    disabledDate={disabledDate}
                                    disabled={checking || scheduleUnavailable || locked || createBookingMutation.isPending}
                                    onChange={() => setRejectedRange(false)}
                                    format="DD/MM/YYYY"
                                    size="large"
                                />
                            </Form.Item>
                            <div aria-live="polite" className="mt-2 text-sm">
                                {scheduleUnavailable && !checking ? (
                                    <Text type="danger">
                                        {t('unit.booking.scheduleError')}
                                        <Button type="link" onClick={onRetry}>{t('unit.booking.retry')}</Button>
                                    </Text>
                                ) : locked ? <Text type="danger">{t('unit.booking.unavailable')}</Text>
                                    : conflict ? <Text type="danger">{t('unit.booking.dateConflict')}</Text>
                                        : dateRange && invalidRange ? <Text type="danger">{t('unit.booking.invalidDateRange')}</Text>
                                            : <Text type="secondary">{t('unit.booking.calendarHint')}</Text>}
                            </div>
                            {canBook && (
                                <div className="mt-3 flex items-center justify-between text-sm">
                                    <Text className="text-gray-500 dark:text-gray-400">
                                        {t('unit.booking.nightsCount', { count: rentalDays })}
                                    </Text>
                                    <Text strong className="text-blue-600 dark:text-blue-400">
                                        {formatPrice(pricePerNight)} × {rentalDays} = {formatPrice(roomAmount)}
                                    </Text>
                                </div>
                            )}
                        </div>

                        {/* Vouchers */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-2 mb-3">
                                <GiftOutlined className="text-orange-500 text-lg" />
                                <Text strong className="text-gray-800 dark:text-gray-200">
                                    {t('unit.booking.selectVoucher')}
                                </Text>
                                <Tag color="orange" className="ml-auto">
                                    {vouchers.length} {t('unit.booking.available')}
                                </Tag>
                            </div>

                            {vouchersLoading ? (
                                <div className="flex justify-center py-10">
                                    <Spin tip={t('unit.booking.vouchersLoading')} />
                                </div>
                            ) : vouchersError ? (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description={t('unit.booking.vouchersLoadError')}
                                    className="py-4"
                                />
                            ) : vouchers.length > 0 ? (
                                <div className="space-y-3 max-h-96 h-auto overflow-y-auto flex flex-col items-center justify-center">
                                    {vouchers.map((voucher) => {
                                        const isSelected = selectedVoucher?.id === voucher.id
                                        const minOrder = Number(voucher.minOrderAmount) || 0
                                        const canApply = roomAmount >= minOrder

                                        return (
                                            <div
                                                key={voucher.id}
                                                onClick={() => canApply && handleSelectVoucher(voucher)}
                                                className={[
                                                    'relative w-[500px] rounded-xl overflow-hidden transition-all duration-300 cursor-pointer',
                                                    isSelected
                                                        ? 'ring-2 ring-blue-500 shadow-lg scale-[1.02]'
                                                        : canApply
                                                            ? 'hover:shadow-md hover:scale-[1.01]'
                                                            : 'opacity-50 cursor-not-allowed'
                                                ].join(' ')}
                                            >
                                                <div className={[
                                                    'flex',
                                                    voucher.discountType === 'PERCENT'
                                                        ? 'bg-linear-to-r from-orange-500 to-red-500'
                                                        : 'bg-linear-to-r from-green-500 to-teal-500'
                                                ].join(' ')}>
                                                    {/* Left side - Discount */}
                                                    <div className="w-24 p-3 flex flex-col items-center justify-center text-white border-r border-dashed border-white/30">
                                                        {voucher.discountType === 'PERCENT' ? (
                                                            <>
                                                                <PercentageOutlined className="text-2xl mb-1" />
                                                                <div className="text-2xl font-bold">{Number(voucher.discountValue)}%</div>
                                                                <div className="text-xs opacity-80">{t('unit.booking.off')}</div>
                                                            </>
                                                        ) : (
                                                            <>
                                                                <DollarOutlined className="text-2xl mb-1" />
                                                                <div className="text-lg font-bold">{formatPrice(voucher.discountValue)}</div>
                                                                <div className="text-xs opacity-80">{t('unit.booking.off')}</div>
                                                            </>
                                                        )}
                                                    </div>

                                                    {/* Right side - Info */}
                                                    <div className="flex-1 p-3 bg-white dark:bg-gray-800">
                                                        <div className="flex items-start justify-between">
                                                            <div>
                                                                <div className="font-semibold text-gray-800 dark:text-gray-200 text-sm">
                                                                    {voucher.name}
                                                                </div>
                                                                <div className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                                                                    {voucher.description}
                                                                </div>
                                                            </div>
                                                            {isSelected && (
                                                                <CheckCircleOutlined className="text-blue-500 text-lg" />
                                                            )}
                                                        </div>
                                                        <div className="flex items-center gap-2 mt-2">
                                                            <Tag color="blue" className="text-xs m-0">
                                                                {voucher.code}
                                                            </Tag>
                                                            {minOrder > 0 && (
                                                                <span className="text-xs text-gray-400">
                                                                    {t('unit.booking.minOrder')}: {formatPrice(minOrder)}
                                                                </span>
                                                            )}
                                                        </div>
                                                        {voucher.maxDiscount && voucher.discountType === 'PERCENT' && (
                                                            <div className="text-xs text-orange-500 mt-1">
                                                                {t('unit.booking.maxDiscount')}: {formatPrice(voucher.maxDiscount)}
                                                            </div>
                                                        )}
                                                    </div>
                                                </div>

                                                {/* Decorative circles */}
                                                <div className="absolute top-1/2 left-[92px] w-4 h-4 bg-gray-50 dark:bg-gray-900 rounded-full -translate-y-1/2 -translate-x-1/2"></div>
                                            </div>
                                        )
                                    })}
                                </div>
                            ) : (
                                <Empty
                                    image={Empty.PRESENTED_IMAGE_SIMPLE}
                                    description={t('unit.booking.noVouchers')}
                                    className="py-4"
                                />
                            )}
                        </div>

                        {/* Note */}
                        <div className="bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-sm border border-gray-100 dark:border-gray-700">
                            <div className="flex items-center gap-2 mb-3">
                                <InfoCircleOutlined className="text-gray-500 text-lg" />
                                <Text strong className="text-gray-800 dark:text-gray-200">
                                    {t('unit.booking.note')}
                                </Text>
                            </div>
                            <Form.Item name="note" className="mb-0">
                                <Input.TextArea
                                    rows={2}
                                    placeholder={t('unit.booking.notePlaceholder')}
                                    className="rounded-xl"
                                />
                            </Form.Item>
                        </div>
                    </Form>
                </div>

                {/* Footer - Price Summary */}
                <div className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 p-4">
                    <div className="space-y-2 mb-4">
                        <div className="flex justify-between text-sm">
                            <Text className="text-gray-500 dark:text-gray-400">
                                {t('unit.booking.roomTotal')} ({rentalDays} {t('unit.booking.nights')})
                            </Text>
                            <Text className="text-gray-700 dark:text-gray-300">
                                {formatPrice(roomAmount)}
                            </Text>
                        </div>
                        {discountAmount > 0 && (
                            <div className="flex justify-between text-sm">
                                <Text className="text-green-600 dark:text-green-400">
                                    {t('unit.booking.discount')}
                                </Text>
                                <Text className="text-green-600 dark:text-green-400">
                                    -{formatPrice(discountAmount)}
                                </Text>
                            </div>
                        )}
                        <Divider className="my-2" />
                        <div className="flex justify-between">
                            <Text strong className="text-lg text-gray-800 dark:text-gray-200">
                                {t('unit.booking.total')}
                            </Text>
                            <Text strong className="text-2xl text-blue-600 dark:text-blue-400">
                                {formatPrice(totalPrice)}
                            </Text>
                        </div>
                    </div>

                    <div className="flex gap-3">
                        <Button
                            onClick={onClose}
                            className="flex-1 h-12 rounded-xl border-gray-300 dark:border-gray-600"
                            size="large"
                        >
                            {t('unit.booking.cancel')}
                        </Button>
                        <Button
                            type="primary"
                            onClick={() => form.submit()}
                            disabled={!isAuthenticated || !canBook || createBookingMutation.isPending}
                            loading={createBookingMutation.isPending}
                            className="flex-1 h-12 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-0 shadow-lg hover:shadow-xl transition-all duration-300"
                            size="large"
                        >
                            {createBookingMutation.isPending
                                ? t('unit.booking.processing')
                                : isAuthenticated
                                    ? t('unit.booking.confirm')
                                    : t('unit.booking.loginRequired')
                            }
                        </Button>
                    </div>

                    {!isAuthenticated && (
                        <div className="mt-3 text-center text-sm text-orange-500">
                            {t('unit.booking.loginToBook')}
                        </div>
                    )}
                </div>
            </div>
        </Drawer>
    )
}

export default BookingDrawer
