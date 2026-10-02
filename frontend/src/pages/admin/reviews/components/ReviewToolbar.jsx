import React from 'react'
import { Button, Input, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { SearchOutlined, ReloadOutlined, ExportOutlined } from '@ant-design/icons'
import HotelSelect from '@components/select/HotelSelect'
import FilterSelect from '@components/select/FilterSelect'
import { ExportButton, RefreshButton } from '@/components/button/ActionButton'

const { Search } = Input

const ReviewToolbar = ({ searchText, setSearchText, ratingFilter, setRatingFilter, hotelFilter, setHotelFilter, onRefresh, onExport, refreshing }) => {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto flex-wrap">
                <Search
                    placeholder={t('admin.reviews.toolbar.search')}
                    allowClear
                    style={{ width: 280 }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    prefix={<SearchOutlined />}
                />
                <FilterSelect
                    placeholder={t('admin.reviews.toolbar.rating')}
                    style={{ width: 170 }}
                    value={ratingFilter}
                    onChange={setRatingFilter}
                    options={[
                        { value: 'all', label: t('admin.reviews.toolbar.allRatings') },
                        { value: '5', label: '5 ⭐' },
                        { value: '4', label: '4 ⭐' },
                        { value: '3', label: '3 ⭐' },
                        { value: '2', label: '2 ⭐' },
                        { value: '1', label: '1 ⭐' }
                    ]}
                />
                <HotelSelect
                    placeholder={t('admin.reviews.toolbar.hotel')}
                    style={{ width: 200 }}
                    value={hotelFilter}
                    onChange={(hotelId) => setHotelFilter(hotelId ?? undefined)}
                />
            </div>

            <Space wrap>
                <RefreshButton onClick={onRefresh} loading={refreshing} />
                <ExportButton onClick={onExport} />
            </Space>
        </div>
    )
}

export default ReviewToolbar
