import React from 'react'
import { Button, Input, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { SearchOutlined, ReloadOutlined, PlusOutlined, ExportOutlined } from '@ant-design/icons'
import HotelSelect from '@components/select/HotelSelect'
import FilterSelect from '@components/select/FilterSelect'
import { CreateButton, ExportButton, RefreshButton } from '@/components/button/ActionButton'

const { Search } = Input

const HotelItemToolbar = ({ searchText, setSearchText, typeFilter, setTypeFilter, hotelFilter, setHotelFilter, statusFilter, setStatusFilter, onCreate, onRefresh, onExport, refreshing }) => {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto flex-wrap">
                <Search
                    placeholder={t('admin.hotelItems.toolbar.search')}
                    allowClear
                    style={{ width: 260 }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    prefix={<SearchOutlined />}
                />
                <FilterSelect
                    placeholder={t('admin.hotelItems.toolbar.type')}
                    style={{ width: 160 }}
                    value={typeFilter}
                    onChange={setTypeFilter}
                    options={[
                        { value: 'all', label: t('admin.hotelItems.toolbar.allTypes') },
                        { value: 'PRODUCT', label: t('admin.hotelItems.itemType.PRODUCT') },
                        { value: 'SERVICE', label: t('admin.hotelItems.itemType.SERVICE') },
                        { value: 'FEE', label: t('admin.hotelItems.itemType.FEE') }
                    ]}
                />
                <HotelSelect
                    placeholder={t('admin.hotelItems.toolbar.hotel')}
                    style={{ width: 200 }}
                    value={hotelFilter}
                    onChange={(hotelId) => setHotelFilter(hotelId ?? undefined)}
                />
                <FilterSelect
                    placeholder={t('admin.hotelItems.toolbar.status')}
                    style={{ width: 160 }}
                    value={statusFilter}
                    onChange={setStatusFilter}
                    options={[
                        { value: 'all', label: t('admin.hotelItems.toolbar.allStatus') },
                        { value: 'active', label: t('admin.hotelItems.status.active') },
                        { value: 'inactive', label: t('admin.hotelItems.status.inactive') }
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

export default HotelItemToolbar
