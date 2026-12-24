import React, { useEffect, useRef, useState, useMemo } from 'react'
import { Drawer, Form, Select, Button, DatePicker, InputNumber, Input, Divider, Typography, Switch } from 'antd'
import { useTranslation } from 'react-i18next'
import { CalendarOutlined, UserOutlined, UserAddOutlined, HomeOutlined, DollarOutlined, TagOutlined, SaveOutlined, CloseOutlined, PhoneOutlined, MailOutlined } from '@ant-design/icons'
import { useGetUnitDetailQuery } from '@pages/public/detail-room/hooks'
import { hasBookingConflict, isBookingDateDisabled, toBookingISO, toPickerDate } from '@/utils/bookingAvailability'
import RoomSelect from '../../../../components/select/RoomSelect'
import HotelSelect from '../../../../components/select/HotelSelect'
import UserSelect from '../../../../components/select/UserSelect'
import VoucherSelect from '../../../../components/select/VoucherSelect'
import { useCreateCustomer } from '../hooks'
import { toast } from 'react-toastify'

const { Title, Text } = Typography
const { RangePicker } = DatePicker

const formatPrice = (value) =>
    new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(value || 0)

const BookingFormDrawer = ({
    visible,
    booking,
    onClose,
    onSubmit,
    loading,
    prefilledHotelId,
    prefilledRoomId,
    prefilledRoom,
    prefilledDateRange
}) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const [isNewCustomer, setIsNewCustomer] = useState(false)
    const [selectedRoom, setSelectedRoom] = useState(null)
    const [selectedVoucher, setSelectedVoucher] = useState(null)
    const createCustomerMutation = useCreateCustomer()

    const isEditing = !!booking
    const watchedHotelId = Form.useWatch('hotelId', form)
    const watchedRoomId = Form.useWatch('roomId', form)
    const watchedStatus = Form.useWatch('status', form)
    const watchedDateRange = Form.useWatch('dateRange', form)
    const watchedExtraAmount = Form.useWatch('extraAmount', form)
    const prevHotelIdRef = useRef(watchedHotelId)
    const holdsRoom = watchedStatus !== 'CANCELLED' && watchedStatus !== 'CHECKED_OUT'
    const schedule = useGetUnitDetailQuery(visible && holdsRoom ? watchedRoomId : undefined)
    const room = schedule.data?.data?.room
    const roomBookings = room?.bookings
    const scheduleError = holdsRoom && watchedRoomId && (schedule.isError || (schedule.isSuccess && !Array.isArray(roomBookings)))
    const unavailable = holdsRoom && watchedRoomId !== booking?.roomId && room?.status === 'LOCK'
    const [checkin, checkout] = watchedDateRange ?? []
    const unchangedDates = booking && checkin?.isSame(toPickerDate(booking.checkinDate), 'day')
        && checkout?.isSame(toPickerDate(booking.checkoutDate), 'day')
    const checkinDate = unchangedDates ? booking.checkinDate : toBookingISO(checkin)
    const checkoutDate = unchangedDates ? booking.checkoutDate : toBookingISO(checkout)
    const invalidRange = checkin && checkout && !checkout.isAfter(checkin, 'day')
    const conflict = holdsRoom && hasBookingConflict(roomBookings, checkinDate, checkoutDate, booking?.id)
    const dateError = invalidRange ? t('unit.booking.invalidDateRange') : conflict ? t('unit.booking.dateConflict') : undefined
    const cannotSubmit = !!dateError || !!scheduleError || unavailable || schedule.isFetching

    useEffect(() => {
        if (prevHotelIdRef.current !== undefined && prevHotelIdRef.current !== watchedHotelId) {
            form.setFieldValue('roomId', undefined)
            form.setFieldValue('voucherId', undefined)
            setSelectedRoom(null)
            setSelectedVoucher(null)
        }
        prevHotelIdRef.current = watchedHotelId
    }, [watchedHotelId, form])

    useEffect(() => {
        if (visible) {
            prevHotelIdRef.current = booking?.room?.hotel?.id ?? prefilledHotelId
            if (booking) {
                setIsNewCustomer(false)
                setSelectedRoom(booking.room)
                setSelectedVoucher(booking.voucher)
                form.setFieldsValue({
                    hotelId: booking.room?.hotel?.id,
                    roomId: booking.roomId,
                    customerId: booking.customerId,
                    dateRange: [toPickerDate(booking.checkinDate), toPickerDate(booking.checkoutDate)],
                    status: booking.status,
                    extraAmount: parseFloat(booking.extraAmount) || 0,
                    voucherId: booking.voucherId || undefined
                })
            } else {
                setIsNewCustomer(false)
                setSelectedRoom(prefilledRoom || null)
                setSelectedVoucher(null)
                form.resetFields()
                form.setFieldsValue({
                    hotelId: prefilledHotelId,
                    roomId: prefilledRoomId,
                    dateRange: prefilledDateRange,
                    status: 'PENDING',
                    extraAmount: 0
                })
            }
        }
    }, [visible, booking, form, prefilledHotelId, prefilledRoomId, prefilledRoom, prefilledDateRange])

    const handleCustomerModeChange = (checked) => {
        setIsNewCustomer(checked)
        form.setFieldsValue({
            customerId: undefined,
            customerName: undefined,
            customerPhone: undefined,
            customerEmail: undefined
        })
    }

    const priceSummary = useMemo(() => {
        const pricePerNight = parseFloat(selectedRoom?.type?.pricePerNight) || 0
        const nights = (watchedDateRange?.[0] && watchedDateRange?.[1])
            ? watchedDateRange[1].diff(watchedDateRange[0], 'day')
            : 0
        const roomTotal = pricePerNight * nights
        const extra = parseFloat(watchedExtraAmount) || 0
        const subtotal = roomTotal + extra

        let discount = 0
        let voucherLabel = ''
        if (selectedVoucher && subtotal > 0) {
            const minOrder = parseFloat(selectedVoucher.minOrderAmount) || 0
            const base = selectedVoucher.appliesTo === 'ROOM' ? roomTotal
                : selectedVoucher.appliesTo === 'EXTRA' ? extra : subtotal
            if (base > 0 && base >= minOrder) {
                if (selectedVoucher.discountType === 'PERCENT') {
                    const pct = parseFloat(selectedVoucher.discountValue) || 0
                    discount = base * (pct / 100)
                    const maxDisc = parseFloat(selectedVoucher.maxDiscount) || Infinity
                    discount = Math.min(base, Math.round(Math.min(discount, maxDisc)))
                    voucherLabel = `${selectedVoucher.code} (-${pct}%)`
                } else if (selectedVoucher.discountType === 'FIXED') {
                    discount = Math.min(base, Math.round(Number(selectedVoucher.discountValue) || 0))
                    voucherLabel = `${selectedVoucher.code} (-${formatPrice(discount)})`
                }
            } else {
                voucherLabel = t('admin.bookings.form.voucherMinNotMet', {
                    defaultValue: `${selectedVoucher.code} (tối thiểu ${formatPrice(minOrder)})`,
                    min: formatPrice(minOrder)
                })
            }
        }

        const finalTotal = Math.max(subtotal - discount, 0)

        return { pricePerNight, nights, roomTotal, extra, subtotal, discount, finalTotal, voucherLabel }
    }, [selectedRoom, selectedVoucher, watchedDateRange, watchedExtraAmount, t])

    const handleFinish = async (values) => {
        if (cannotSubmit || loading || createCustomerMutation.isPending || !checkinDate || !checkoutDate) return
        const payload = {
            roomId: values.roomId,
            checkinDate,
            checkoutDate,
            status: values.status,
            extraAmount: String(values.extraAmount || 0),
            voucherId: values.voucherId || null
        }

        if (isNewCustomer) {
            const newCustomer = {
                fullName: values.customerName,
                phone: values.customerPhone,
                email: values.customerEmail || null,
                password: crypto.randomUUID(),
                role_id: '770e8400-e29b-41d4-a716-446655440003'
            }
            try {
                const data = await createCustomerMutation.mutateAsync(newCustomer)
                payload.customerId = data.data.user.id
                // Keep the registered customer if the room is taken before the booking is saved.
                setIsNewCustomer(false)
                form.setFieldValue('customerId', payload.customerId)
            } catch (error) {
                toast.error(error?.response?.data?.message || 'Create customer error')
                return
            }
        } else {
            payload.customerId = values.customerId
        }

        if (isEditing) {
            onSubmit({ id: booking.id, ...payload })
        } else {
            onSubmit(payload)
        }
    }

    const showPriceSummary = selectedRoom && priceSummary.pricePerNight > 0

    return (
        <Drawer
            title={
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                        <CalendarOutlined className="text-xl text-blue-600" />
                    </div>
                    <div>
                        <Title level={5} className="mb-0!">
                            {isEditing
                                ? t('admin.bookings.form.editTitle')
                                : t('admin.bookings.form.createTitle')
                            }
                        </Title>
                        <Text className="text-xs text-gray-500 dark:text-gray-400">
                            {t('admin.bookings.description')}
                        </Text>
                    </div>
                </div>
            }
            placement="right"
            width={560}
            open={visible}
            onClose={onClose}
            destroyOnHidden
            footer={
                <div className="flex justify-end gap-3 p-2">
                    <Button icon={<CloseOutlined />} onClick={onClose}>
                        {t('admin.bookings.form.cancel')}
                    </Button>
                    <Button
                        type="primary"
                        icon={<SaveOutlined />}
                        loading={loading || createCustomerMutation.isPending}
                        disabled={cannotSubmit}
                        onClick={() => form.submit()}
                        className="min-w-[120px]"
                    >
                        {loading
                            ? (isEditing ? t('admin.bookings.form.updating') : t('admin.bookings.form.creating'))
                            : t('admin.bookings.form.submit')
                        }
                    </Button>
                </div>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleFinish}
                requiredMark="optional"
                validateTrigger="onBlur"
            >
                {/* Hotel & Room */}
                <div className="grid grid-cols-2 gap-4">
                    <Form.Item
                        name="hotelId"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <HomeOutlined className="text-indigo-500" />
                                {t('admin.bookings.form.hotelId')}
                            </span>
                        }
                        rules={[{ required: true, message: t('admin.bookings.form.hotelIdRequired') }]}
                    >
                        <HotelSelect operational
                            placeholder={t('admin.bookings.form.hotelIdPlaceholder')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="roomId"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <HomeOutlined className="text-indigo-500" />
                                {t('admin.bookings.form.roomId')}
                            </span>
                        }
                        rules={[{ required: true, message: t('admin.bookings.form.roomIdRequired') }]}
                        validateStatus={unavailable ? 'error' : undefined}
                        help={unavailable ? t('unit.booking.unavailable') : undefined}
                    >
                        <RoomSelect
                            placeholder={watchedHotelId
                                ? t('admin.bookings.form.roomIdPlaceholder')
                                : t('admin.bookings.form.selectHotelFirst', 'Chọn khách sạn trước')
                            }
                            hotelId={watchedHotelId}
                            disabled={!watchedHotelId}
                            onItemSelect={setSelectedRoom}
                        />
                    </Form.Item>
                </div>

                <Divider className="my-3!" />

                {/* Customer Section */}
                <div className="flex items-center justify-between mb-4">
                    <span className="flex items-center gap-1.5 font-medium">
                        <UserOutlined className="text-blue-500" />
                        {t('admin.bookings.form.customerInfo', 'Thông tin khách hàng')}
                    </span>
                    {!isEditing && (
                        <div className="flex items-center gap-2">
                            <Text className="text-xs text-gray-500">
                                {isNewCustomer
                                    ? t('admin.bookings.form.newCustomer', 'Khách mới')
                                    : t('admin.bookings.form.existingCustomer', 'Khách đã có')
                                }
                            </Text>
                            <Switch
                                size="small"
                                checked={isNewCustomer}
                                onChange={handleCustomerModeChange}
                                checkedChildren={<UserAddOutlined />}
                                unCheckedChildren={<UserOutlined />}
                            />
                        </div>
                    )}
                </div>

                {!isNewCustomer ? (
                    <Form.Item
                        name="customerId"
                        rules={[{ required: true, message: t('admin.bookings.form.customerIdRequired') }]}
                    >
                        <UserSelect
                            placeholder={t('admin.bookings.form.customerIdPlaceholder')}
                            disabled={isEditing}
                        />
                    </Form.Item>
                ) : (
                    <div className="grid grid-cols-2 gap-4">
                        <Form.Item
                            name="customerName"
                            label={
                                <span className="flex items-center gap-1.5 font-medium text-sm">
                                    <UserOutlined className="text-blue-500" />
                                    {t('admin.bookings.form.customerName', 'Họ tên')}
                                </span>
                            }
                            rules={[{ required: true, whitespace: true, max: 50, message: t('admin.bookings.form.customerNameRequired', 'Vui lòng nhập họ tên') }]}
                        >
                            <Input
                                placeholder={t('admin.bookings.form.customerNamePlaceholder', 'Nhập họ tên khách hàng')}
                            />
                        </Form.Item>

                        <Form.Item
                            name="customerPhone"
                            label={
                                <span className="flex items-center gap-1.5 font-medium text-sm">
                                    <PhoneOutlined className="text-green-500" />
                                    {t('admin.bookings.form.customerPhone', 'Số điện thoại')}
                                </span>
                            }
                            rules={[{ required: true, whitespace: true, max: 20, message: t('admin.bookings.form.customerPhoneRequired', 'Vui lòng nhập số điện thoại') }]}
                        >
                            <Input
                                placeholder={t('admin.bookings.form.customerPhonePlaceholder', 'Nhập số điện thoại')}
                            />
                        </Form.Item>

                        <Form.Item
                            name="customerEmail"
                            className="col-span-2"
                            label={
                                <span className="flex items-center gap-1.5 font-medium text-sm">
                                    <MailOutlined className="text-orange-500" />
                                    {t('admin.bookings.form.customerEmail', 'Email')}
                                </span>
                            }
                            rules={[{ required: true, type: 'email', message: t('admin.bookings.form.customerEmailInvalid', 'Email không hợp lệ') }]}
                        >
                            <Input
                                placeholder={t('admin.bookings.form.customerEmail', 'Email')}
                            />
                        </Form.Item>
                    </div>
                )}

                <Divider className="my-3!" />

                {/* Date Range */}
                <Form.Item
                    name="dateRange"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <CalendarOutlined className="text-green-500" />
                            {t('admin.bookings.form.dateRange')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.bookings.form.dateRangeRequired') }]}
                    validateStatus={dateError || scheduleError ? 'error' : undefined}
                    help={scheduleError ? (
                        <span>
                            {t('unit.booking.scheduleError')}
                            <Button type="link" loading={schedule.isFetching} onClick={() => schedule.refetch()}>
                                {t('admin.bookings.toolbar.refresh')}
                            </Button>
                        </span>
                    ) : dateError}
                >
                    <RangePicker
                        disabledDate={(current, info) => holdsRoom && isBookingDateDisabled(current, info, roomBookings, booking?.id)}
                        size="large"
                        className="w-full rounded-lg"
                        format="DD/MM/YYYY"
                        placeholder={[
                            t('admin.bookings.detail.checkin'),
                            t('admin.bookings.detail.checkout')
                        ]}
                    />
                </Form.Item>

                {/* Status */}
                {isEditing && (
                    <Form.Item
                        name="status"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <TagOutlined className="text-orange-500" />
                                {t('admin.bookings.form.status')}
                            </span>
                        }
                        rules={[{ required: true, message: t('admin.bookings.form.statusRequired') }]}
                    >
                        <Select
                            size="large"
                            placeholder={t('admin.bookings.form.statusPlaceholder')}
                            options={[
                                { value: 'PENDING', label: t('admin.bookings.status.PENDING') },
                                { value: 'CONFIRMED', label: t('admin.bookings.status.CONFIRMED') },
                                { value: 'CANCELLED', label: t('admin.bookings.status.CANCELLED') }
                            ]}
                        />
                    </Form.Item>
                )}

                <Divider className="my-3!" />

                {/* Extra Amount */}
                <Form.Item
                    name="extraAmount"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <DollarOutlined className="text-amber-500" />
                            {t('admin.bookings.form.extraAmount')}
                        </span>
                    }
                >
                    <InputNumber
                        placeholder={t('admin.bookings.form.extraAmountPlaceholder')}
                        size="large"
                        className="rounded-lg w-full"
                        min={0}
                        step={50000}
                        formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={(value) => value.replace(/,/g, '')}
                        addonAfter="VND"
                    />
                </Form.Item>

                {/* Voucher */}
                <Form.Item
                    name="voucherId"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <TagOutlined className="text-purple-500" />
                            {t('admin.bookings.form.voucherId')}
                        </span>
                    }
                >
                    <VoucherSelect
                        placeholder={t('admin.bookings.form.voucherIdPlaceholder')}
                        hotelId={watchedHotelId}
                        onItemSelect={setSelectedVoucher}
                    />
                </Form.Item>
            </Form>

            {/* Price Summary */}
            {showPriceSummary && (
                <div className="mt-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800/50 p-4">
                    <div className="flex items-center gap-2 mb-3">
                        <DollarOutlined className="text-blue-500" />
                        <span className="font-semibold text-gray-800 dark:text-gray-200">
                            {t('admin.bookings.form.priceSummary', 'Chi tiết giá')}
                        </span>
                    </div>

                    <div className="space-y-2 text-sm">
                        {/* Room info */}
                        <div className="flex items-center justify-between text-gray-600 dark:text-gray-400">
                            <span>
                                {selectedRoom?.type?.name} — {t('admin.bookings.form.room', 'Phòng')} {selectedRoom?.number}
                            </span>
                        </div>

                        {/* Price per night */}
                        <div className="flex items-center justify-between">
                            <span className="text-gray-600 dark:text-gray-400">
                                {t('admin.bookings.form.pricePerNight', 'Đơn giá / đêm')}
                            </span>
                            <span className="font-medium">{formatPrice(priceSummary.pricePerNight)}</span>
                        </div>

                        {/* Nights */}
                        {priceSummary.nights > 0 && (
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600 dark:text-gray-400">
                                    {t('admin.bookings.form.nights', 'Số đêm')}
                                </span>
                                <span className="font-medium">
                                    {priceSummary.nights} {t('admin.bookings.form.nightUnit', 'đêm')}
                                </span>
                            </div>
                        )}

                        {/* Room total */}
                        {priceSummary.nights > 0 && (
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600 dark:text-gray-400">
                                    {t('admin.bookings.form.roomTotal', 'Tiền phòng')}
                                </span>
                                <span className="font-medium">{formatPrice(priceSummary.roomTotal)}</span>
                            </div>
                        )}

                        {/* Extra amount */}
                        {priceSummary.extra > 0 && (
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600 dark:text-gray-400">
                                    {t('admin.bookings.form.extraAmount')}
                                </span>
                                <span className="font-medium">{formatPrice(priceSummary.extra)}</span>
                            </div>
                        )}

                        {/* Subtotal */}
                        {(priceSummary.extra > 0 || priceSummary.discount > 0) && priceSummary.nights > 0 && (
                            <>
                                <Divider className="my-2!" />
                                <div className="flex items-center justify-between">
                                    <span className="text-gray-600 dark:text-gray-400">
                                        {t('admin.bookings.form.subtotal', 'Tạm tính')}
                                    </span>
                                    <span className="font-medium">{formatPrice(priceSummary.subtotal)}</span>
                                </div>
                            </>
                        )}

                        {/* Voucher discount */}
                        {selectedVoucher && priceSummary.nights > 0 && (
                            <div className="flex items-center justify-between">
                                <span className="text-gray-600 dark:text-gray-400">
                                    {priceSummary.voucherLabel}
                                </span>
                                {priceSummary.discount > 0 && (
                                    <span className="font-medium text-green-600">
                                        -{formatPrice(priceSummary.discount)}
                                    </span>
                                )}
                            </div>
                        )}

                        {/* Final total */}
                        {priceSummary.nights > 0 && (
                            <>
                                <Divider className="my-2!" />
                                <div className="flex items-center justify-between">
                                    <span className="font-semibold text-gray-800 dark:text-gray-200 text-base">
                                        {t('admin.bookings.form.finalTotal', 'Tổng cộng')}
                                    </span>
                                    <span className="font-bold text-blue-600 text-lg">
                                        {formatPrice(priceSummary.finalTotal)}
                                    </span>
                                </div>
                            </>
                        )}

                        {/* No date selected hint */}
                        {priceSummary.nights === 0 && (
                            <div className="text-center text-gray-400 dark:text-gray-500 text-xs italic pt-1">
                                {t('admin.bookings.form.selectDateHint', 'Chọn ngày check-in / check-out để xem tổng giá')}
                            </div>
                        )}
                    </div>
                </div>
            )}
        </Drawer>
    )
}

export default BookingFormDrawer
