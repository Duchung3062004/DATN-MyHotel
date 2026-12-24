import React, { useEffect, useMemo, useState } from 'react'
import { Button, Card, DatePicker, Input, Modal, Space, Table, Tag, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { hasBookingConflict, toPickerDate } from '@/utils/bookingAvailability'
import HotelSelect from '@components/select/HotelSelect'
import { useGetRoomsForBooking } from '../hooks'

const { Text } = Typography
const { RangePicker } = DatePicker
const currencyFormatter = new Intl.NumberFormat('vi-VN', {
    style: 'currency',
    currency: 'VND'
})

const BookingRoomPickerModal = ({ visible, onClose, defaultHotelId, onBookNow, loadingDefaultHotel }) => {
    const { t } = useTranslation()

    const [tempFilters, setTempFilters] = useState({
        hotelId: undefined,
        floor: '',
        capacity: '',
        bedSingle: '',
        bedDouble: '',
        dateRange: null
    })
    const [appliedFilters, setAppliedFilters] = useState({
        hotelId: undefined,
        floor: '',
        capacity: '',
        bedSingle: '',
        bedDouble: '',
        dateRange: null
    })
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    useEffect(() => {
        if (!visible) return
        const nextHotelId = defaultHotelId || undefined
        const nextState = {
            hotelId: nextHotelId,
            floor: '',
            capacity: '',
            bedSingle: '',
            bedDouble: '',
            dateRange: null
        }
        setTempFilters(nextState)
        setAppliedFilters(nextState)
        setPage(1)
    }, [visible, defaultHotelId])

    const queryFilters = useMemo(() => ({
        hotelId: appliedFilters.hotelId,
        floor: appliedFilters.floor || undefined,
        capacity: appliedFilters.capacity || undefined,
        bedSingle: appliedFilters.bedSingle || undefined,
        bedDouble: appliedFilters.bedDouble || undefined,
        checkinDate: appliedFilters.dateRange?.[0]
            ? appliedFilters.dateRange[0].format('YYYY-MM-DD')
            : undefined,
        checkoutDate: appliedFilters.dateRange?.[1]
            ? appliedFilters.dateRange[1].format('YYYY-MM-DD')
            : undefined,
        page,
        limit: pageSize
    }), [appliedFilters, page, pageSize])

    const { data, isLoading, isFetching, error } = useGetRoomsForBooking(queryFilters, {
        enabled: visible && !!appliedFilters.hotelId
    })

    const rows = useMemo(() => {
        const rooms = data?.items ?? []
        const [checkin, checkout] = appliedFilters.dateRange ?? []
        if (!checkin || !checkout) return rooms
        return rooms.map((room) => room.status === 'AVAILABLE' && hasBookingConflict(room.bookings, checkin, checkout)
            ? { ...room, status: 'OCCUPIED' }
            : room)
    }, [data, appliedFilters.dateRange])
    const pagination = data?.pagination ?? {}
    const totalItems = pagination?.totalItems ?? 0
    const totalPages = pagination?.totalPages ?? 1

    const summary = useMemo(() => {
        return rows.reduce((acc, room) => {
            const status = room?.status
            if (status === 'AVAILABLE') acc.available += 1
            if (status === 'LOCK') acc.locked += 1
            if (status === 'MAINTENANCE') acc.maintenance += 1
            return acc
        }, {
            available: 0,
            locked: 0,
            maintenance: 0
        })
    }, [rows])

    const updateFilter = (key, value) => {
        setTempFilters((prev) => ({
            ...prev,
            [key]: value
        }))
    }

    const handleApplyFilters = () => {
        setAppliedFilters(tempFilters)
        setPage(1)
    }

    const handleResetFilters = () => {
        const resetFilters = {
            hotelId: defaultHotelId || undefined,
            floor: '',
            capacity: '',
            bedSingle: '',
            bedDouble: '',
            dateRange: null
        }
        setTempFilters(resetFilters)
        setAppliedFilters(resetFilters)
        setPage(1)
    }

    const getStatusMeta = (status) => {
        const mapping = {
            AVAILABLE: {
                color: 'green',
                label: t('admin.bookings.roomPicker.status.AVAILABLE')
            },
            OCCUPIED: {
                color: 'red',
                label: t('unit.booking.unavailable')
            },
            LOCK: {
                color: 'red',
                label: t('admin.bookings.roomPicker.status.LOCK')
            },
            MAINTENANCE: {
                color: 'gold',
                label: t('admin.bookings.roomPicker.status.MAINTENANCE')
            }
        }
        return mapping[status] || {
            color: 'default',
            label: status || '--'
        }
    }

    const renderUpcomingBookings = (room) => {
        const upcomingBookings = room?.bookings ?? room?.upcomingBookings ?? room?.bookingRanges ?? []

        if (!upcomingBookings.length) {
            return <Text type="secondary">{t('admin.bookings.roomPicker.noUpcomingBooking')}</Text>
        }

        return (
            <Space wrap size={[4, 6]}>
                {upcomingBookings.slice(0, 3).map((booking, index) => {
                    const startDate = booking?.checkinDate || booking?.startDate
                    const endDate = booking?.checkoutDate || booking?.endDate
                    const status = booking?.status
                    const statusLabel = status
                        ? t(`admin.bookings.status.${status}`, status)
                        : t('admin.bookings.roomPicker.dateUnavailable')
                    const label = startDate && endDate
                        ? `${toPickerDate(startDate).format('DD/MM')} - ${toPickerDate(endDate).format('DD/MM')} (${statusLabel})`
                        : t('admin.bookings.roomPicker.dateUnavailable')

                    return (
                        <Tag key={`${room.id}-${index}`} color={status === 'CONFIRMED' ? 'green' : 'orange'}>
                            {label}
                        </Tag>
                    )
                })}
                {upcomingBookings.length > 3 && (
                    <Tag>{`+${upcomingBookings.length - 3}`}</Tag>
                )}
            </Space>
        )
    }

    const columns = [
        {
            title: t('admin.bookings.roomPicker.table.room'),
            dataIndex: 'number',
            key: 'number',
            width: 100,
            render: (_, room) => <Text strong>{room?.number || '--'}</Text>
        },
        {
            title: t('admin.bookings.roomPicker.table.roomType'),
            dataIndex: ['type', 'name'],
            key: 'roomType',
            width: 180,
            render: (_, room) => room?.type?.name || '--'
        },
        {
            title: t('admin.bookings.roomPicker.table.floor'),
            dataIndex: 'floor',
            key: 'floor',
            width: 90,
            render: (value) => value ?? '--'
        },
        {
            title: t('admin.bookings.roomPicker.table.capacity'),
            dataIndex: 'capacity',
            key: 'capacity',
            width: 110,
            render: (value) => value ?? '--'
        },
        {
            title: t('admin.bookings.roomPicker.table.bedSingle'),
            dataIndex: 'bedSingle',
            key: 'bedSingle',
            width: 120,
            render: (value) => value ?? 0
        },
        {
            title: t('admin.bookings.roomPicker.table.bedDouble'),
            dataIndex: 'bedDouble',
            key: 'bedDouble',
            width: 120,
            render: (value) => value ?? 0
        },
        {
            title: t('admin.bookings.roomPicker.table.status'),
            dataIndex: 'status',
            key: 'status',
            width: 130,
            render: (value) => {
                const statusMeta = getStatusMeta(value)
                return (
                    <Tag color={statusMeta.color}>
                        {statusMeta.label}
                    </Tag>
                )
            }
        },
        {
            title: t('admin.bookings.roomPicker.table.pricePerNight'),
            key: 'price',
            width: 150,
            render: (_, room) => currencyFormatter.format(room?.type?.pricePerNight || 0)
        },
        {
            title: t('admin.bookings.roomPicker.table.upcomingBookings'),
            key: 'upcomingBookings',
            width: 320,
            render: (_, room) => renderUpcomingBookings(room)
        },
        {
            title: t('admin.bookings.roomPicker.table.actions'),
            key: 'actions',
            width: 130,
            render: (_, room) => (
                <Button
                    type="primary"
                    disabled={isFetching || room?.status !== 'AVAILABLE'}
                    onClick={() => onBookNow(room, appliedFilters.dateRange)}
                >
                    {t('admin.bookings.roomPicker.bookNow')}
                </Button>
            )
        }
    ]

    return (
        <Modal
            title={t('admin.bookings.roomPicker.title')}
            open={visible}
            onCancel={onClose}
            footer={null}
            width={1600}
            destroyOnHidden
        >
            <Card className="mb-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-3 mb-3">
                    <div className="rounded-lg border border-gray-200 dark:border-gray-700 p-3 bg-white dark:bg-gray-900">
                        <Text type="secondary">{t('admin.bookings.roomPicker.summary.total')}</Text>
                        <div className="text-lg font-semibold text-gray-900 dark:text-gray-100">{totalItems}</div>
                    </div>
                    <div className="rounded-lg border border-green-200 dark:border-green-700 p-3 bg-green-50 dark:bg-green-900/20">
                        <Text type="secondary">{t('admin.bookings.roomPicker.summary.available')}</Text>
                        <div className="text-lg font-semibold text-green-700 dark:text-green-300">{summary.available}</div>
                    </div>
                    <div className="rounded-lg border border-red-200 dark:border-red-700 p-3 bg-red-50 dark:bg-red-900/20">
                        <Text type="secondary">{t('admin.bookings.roomPicker.summary.locked')}</Text>
                        <div className="text-lg font-semibold text-red-700 dark:text-red-300">{summary.locked}</div>
                    </div>
                    <div className="rounded-lg border border-yellow-200 dark:border-yellow-700 p-3 bg-yellow-50 dark:bg-yellow-900/20">
                        <Text type="secondary">{t('admin.bookings.roomPicker.summary.maintenance')}</Text>
                        <div className="text-lg font-semibold text-yellow-700 dark:text-yellow-200">{summary.maintenance}</div>
                    </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
                    <HotelSelect operational
                        value={tempFilters.hotelId}
                        onChange={(hotelId) => {
                            const next = { ...tempFilters, hotelId }
                            setTempFilters(next)
                            setAppliedFilters(next)
                            setPage(1)
                        }}
                        placeholder={t('admin.bookings.roomPicker.filters.hotelPlaceholder')}
                        disabled={loadingDefaultHotel}
                    />
                    <Input
                        value={tempFilters.floor}
                        onChange={(event) => updateFilter('floor', event.target.value)}
                        placeholder={t('admin.bookings.roomPicker.filters.floorPlaceholder')}
                    />
                    <Input
                        value={tempFilters.capacity}
                        onChange={(event) => updateFilter('capacity', event.target.value)}
                        placeholder={t('admin.bookings.roomPicker.filters.capacityPlaceholder')}
                    />
                    <Input
                        value={tempFilters.bedSingle}
                        onChange={(event) => updateFilter('bedSingle', event.target.value)}
                        placeholder={t('admin.bookings.roomPicker.filters.bedSinglePlaceholder')}
                    />
                    <Input
                        value={tempFilters.bedDouble}
                        onChange={(event) => updateFilter('bedDouble', event.target.value)}
                        placeholder={t('admin.bookings.roomPicker.filters.bedDoublePlaceholder')}
                    />
                    <RangePicker
                        value={tempFilters.dateRange}
                        disabledDate={(current, { from }) => !!from && current.isSame(from, 'day')}
                        onChange={(value) => updateFilter('dateRange', value)}
                        className="w-full"
                        format="DD/MM/YYYY"
                        placeholder={[
                            t('admin.bookings.roomPicker.filters.checkinPlaceholder'),
                            t('admin.bookings.roomPicker.filters.checkoutPlaceholder')
                        ]}
                    />
                </div>

                <div className="flex justify-end mt-3 gap-2">
                    <Button onClick={handleResetFilters}>
                        {t('admin.bookings.roomPicker.filters.reset')}
                    </Button>
                    <Button type="primary" onClick={handleApplyFilters}>
                        {t('admin.bookings.roomPicker.filters.apply')}
                    </Button>
                </div>
            </Card>

            <Table
                rowKey="id"
                loading={isLoading || isFetching}
                columns={columns}
                dataSource={rows}
                scroll={{ x: 1450 }}
                pagination={{
                    current: pagination.currentPage || page,
                    pageSize: pagination.itemsPerPage || pageSize,
                    total: totalItems,
                    showSizeChanger: true,
                    showTotal: (total, range) => t('admin.bookings.pagination.total', {
                        start: range[0],
                        end: range[1],
                        total
                    }),
                    onChange: (nextPage, nextPageSize) => {
                        setPage(nextPage)
                        setPageSize(nextPageSize)
                    }
                }}
                locale={{
                    emptyText: error
                        ? error.response?.data?.message || t('common.messages.loadError', 'Không tải được phòng')
                        : !appliedFilters.hotelId
                            ? t('admin.bookings.roomPicker.filters.hotelPlaceholder')
                            : t('admin.bookings.roomPicker.empty')
                }}
            />
            <div className="mt-2 text-right text-xs text-gray-500 dark:text-gray-400">
                {t('admin.bookings.roomPicker.pageInfo', {
                    current: pagination.currentPage || page,
                    total: totalPages
                })}
            </div>
        </Modal>
    )
}

export default BookingRoomPickerModal
