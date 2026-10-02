import React from 'react'
import { Button, Input, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { SearchOutlined, ReloadOutlined, PlusOutlined, ExportOutlined } from '@ant-design/icons'
import HotelSelect from '@components/select/HotelSelect'
import { CreateButton, ExportButton, RefreshButton } from '@/components/button/ActionButton'

const { Search } = Input

const RoomTypeToolbar = ({ searchText, setSearchText, hotelFilter, setHotelFilter, onCreate, onRefresh, onExport, refreshing }) => {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <Search
                    placeholder={t('admin.roomTypes.toolbar.search')}
                    allowClear
                    style={{ width: 280 }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    prefix={<SearchOutlined />}
                />
                <HotelSelect
                    placeholder={t('admin.roomTypes.toolbar.hotel')}
                    style={{ width: 220 }}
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

export default RoomTypeToolbar
