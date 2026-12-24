import React from 'react'
import { Button, Input, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { SearchOutlined, ReloadOutlined, PlusOutlined, ExportOutlined, FilterOutlined } from '@ant-design/icons'
import HotelSelect from '@components/select/HotelSelect'
import FilterSelect from '@components/select/FilterSelect'
import { CreateButton, ExportButton, RefreshButton } from '@/components/button/ActionButton'

const { Search } = Input

const RoomToolbar = ({ searchText, setSearchText, statusFilter, setStatusFilter, hotelFilter, setHotelFilter, onCreate, onRefresh, onExport, refreshing }) => {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <Search
                    placeholder={t('admin.rooms.toolbar.search')}
                    allowClear
                    style={{ width: 200 }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    prefix={<SearchOutlined />}
                />
                <FilterSelect
                    placeholder={t('admin.rooms.toolbar.status')}
                    style={{ width: 200 }}
                    value={statusFilter}
                    onChange={setStatusFilter}
                    allowClear={true}
                    prefix={<span className="text-gray-500">
                        {t('admin.rooms.toolbar.status')}:
                    </span>}
                    options={[
                        { value: 'AVAILABLE', label: t('admin.rooms.status.available') },
                        { value: 'LOCK', label: t('admin.rooms.status.lock') },
                    ]}
                />
                <HotelSelect operational
                    placeholder={t('admin.rooms.toolbar.hotel')}
                    style={{ width: 200 }}
                    value={hotelFilter}
                    onChange={(hotelId) => setHotelFilter(hotelId ?? undefined)}
                />
            </div>

            <Space wrap>
                <RefreshButton
                    onClick={onRefresh}
                    refreshing={refreshing}
                />
                <ExportButton
                    onClick={onExport}
                />
                <CreateButton
                    onClick={onCreate}
                />
            </Space>
        </div>
    )
}

export default RoomToolbar
