import React from 'react'
import { Input, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { SearchOutlined } from '@ant-design/icons'
import FilterSelect from '@components/select/FilterSelect'
import { CreateButton, ExportButton, RefreshButton } from '@/components/button/ActionButton'

const { Search } = Input

const HotelToolbar = ({ searchText, setSearchText, parkingFilter, setParkingFilter, onCreate, onRefresh, onExport, refreshing }) => {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <Search
                    placeholder={t('admin.hotels.toolbar.search')}
                    allowClear
                    style={{ width: 300 }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    prefix={<SearchOutlined />}
                />
                <FilterSelect
                    placeholder={t('admin.hotels.toolbar.parking')}
                    style={{ width: 170 }}
                    value={parkingFilter}
                    onChange={setParkingFilter}
                    options={[
                        { value: 'all', label: t('admin.hotels.toolbar.all') },
                        { value: 'yes', label: t('admin.hotels.parking.yes') },
                        { value: 'no', label: t('admin.hotels.parking.no') }
                    ]}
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

export default HotelToolbar
