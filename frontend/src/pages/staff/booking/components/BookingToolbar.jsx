import React from 'react'
import { Button, Input, Select, Space, DatePicker } from 'antd'
import { useTranslation } from 'react-i18next'
import { SearchOutlined, ReloadOutlined, PlusOutlined, ExportOutlined } from '@ant-design/icons'
import HotelSelect from '../../../../components/select/HotelSelect'
import dayjs from 'dayjs'

const { Search } = Input
const { RangePicker } = DatePicker

const BookingToolbar = ({ statusFilter, setStatusFilter, setHotelFilter, dateRange, setDateRange, onCreate, onRefresh, onExport, refreshing }) => {
    const { t } = useTranslation()

    const handleHotelChange = (hotelId) => {
        setHotelFilter(hotelId ?? undefined)
    }

    const rangePresets = [
        { label: t('common.dateRanges.yesterday'), value: [dayjs().add(-1, 'd'), dayjs().add(-1, 'd')] },
        { label: t('common.dateRanges.last7Days'), value: [dayjs().add(-7, 'd'), dayjs()] },
        { label: t('common.dateRanges.last30Days'), value: [dayjs().add(-30, 'd'), dayjs()] },
        { label: t('common.dateRanges.thisWeek'), value: [dayjs().startOf('week'), dayjs().endOf('week')] },
        { label: t('common.dateRanges.lastWeek'), value: [dayjs().startOf('week').add(-1, 'week'), dayjs().endOf('week').add(-1, 'week')] },
        { label: t('common.dateRanges.thisMonth'), value: [dayjs().startOf('month'), dayjs().endOf('month')] },
        { label: t('common.dateRanges.lastMonth'), value: [dayjs().startOf('month').add(-1, 'month'), dayjs().endOf('month').add(-1, 'month')] },
    ];

    return (
        <div className="flex flex-col gap-4 mb-6">
            <div className="flex items-center gap-3 flex-nowrap">
                {/* <Search
                    placeholder={t('admin.bookings.toolbar.search')}
                    allowClear
                    style={{ width: 240, flex: 'none' }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    prefix={<SearchOutlined />}
                /> */}
                <Select
                    placeholder={t('admin.bookings.toolbar.status')}
                    style={{ width: 170, flex: 'none' }}
                    value={statusFilter}
                    onChange={setStatusFilter}
                    options={[
                        { value: 'all', label: t('admin.bookings.toolbar.allStatus') },
                        { value: 'PENDING', label: t('admin.bookings.status.PENDING') },
                        { value: 'CONFIRMED', label: t('admin.bookings.status.CONFIRMED') },
                        { value: 'CHECKED_IN', label: t('admin.bookings.status.CHECKED_IN') },
                        { value: 'CHECKED_OUT', label: t('admin.bookings.status.CHECKED_OUT') },
                        { value: 'CANCELLED', label: t('admin.bookings.status.CANCELLED') }
                    ]}
                />
                <HotelSelect operational
                    placeholder={t('admin.bookings.toolbar.hotel')}
                    onChange={handleHotelChange}
                    style={{ width: 200, flex: 'none' }}
                />
                <RangePicker
                    value={dateRange}
                    onChange={setDateRange}
                    format="DD/MM/YYYY"
                    placeholder={[
                        t('admin.bookings.toolbar.startDate', 'Từ ngày'),
                        t('admin.bookings.toolbar.endDate', 'Đến ngày')
                    ]}
                    style={{ width: 260, flex: 'none' }}
                    presets={rangePresets}
                    allowClear
                />

                <div className="ml-auto flex items-center gap-2 flex-nowrap">
                    <Button
                        icon={<ReloadOutlined spin={refreshing} />}
                        onClick={onRefresh}
                        loading={refreshing}
                        variant='solid'
                        color='green'
                    >
                        {t('admin.bookings.toolbar.refresh')}
                    </Button>
                    <Button icon={<ExportOutlined />} onClick={onExport} variant='solid' color='purple'>
                        {t('admin.bookings.toolbar.export')}
                    </Button>
                    <Button type="primary" icon={<PlusOutlined />} onClick={onCreate}>
                        {t('admin.bookings.create')}
                    </Button>
                </div>
            </div>
        </div>
    )
}

export default BookingToolbar
