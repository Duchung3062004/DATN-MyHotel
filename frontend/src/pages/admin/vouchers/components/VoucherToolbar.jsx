import React from 'react'
import { Button, Input, Select, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { SearchOutlined, PlusOutlined, ExportOutlined } from '@ant-design/icons'
import { CreateButton, ExportButton, RefreshButton } from '@/components/button/ActionButton'

const { Search } = Input

const VoucherToolbar = ({ searchText, setSearchText, statusFilter, setStatusFilter, typeFilter, setTypeFilter, hotelFilter, setHotelFilter, hotels, onCreate, onRefresh, onExport }) => {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto flex-wrap">
                <Search
                    placeholder={t('admin.vouchers.toolbar.search')}
                    allowClear
                    style={{ width: 260 }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    prefix={<SearchOutlined />}
                />
                <Select
                    placeholder={t('admin.vouchers.toolbar.status')}
                    style={{ width: 140 }}
                    value={statusFilter}
                    onChange={setStatusFilter}
                    options={[
                        { value: 'all', label: t('admin.vouchers.toolbar.all') },
                        { value: 'active', label: t('admin.vouchers.status.active') },
                        { value: 'inactive', label: t('admin.vouchers.status.inactive') },
                        { value: 'expired', label: t('admin.vouchers.status.expired') }
                    ]}
                />
                <Select
                    placeholder={t('admin.vouchers.toolbar.type')}
                    style={{ width: 160 }}
                    value={typeFilter}
                    onChange={setTypeFilter}
                    options={[
                        { value: 'all', label: t('admin.vouchers.toolbar.all') },
                        { value: 'PERCENT', label: t('admin.vouchers.discountType.percent') },
                        { value: 'FIXED', label: t('admin.vouchers.discountType.fixed') }
                    ]}
                />
                {hotels.length > 0 && (
                    <Select
                        placeholder={t('admin.vouchers.toolbar.hotel')}
                        style={{ width: 200 }}
                        value={hotelFilter}
                        onChange={setHotelFilter}
                        options={[
                            { value: 'all', label: t('admin.vouchers.toolbar.all') },
                            ...hotels.map(h => ({ value: h.id, label: h.name }))
                        ]}
                    />
                )}
            </div>

            <Space wrap>
                <RefreshButton onClick={onRefresh} />
                <ExportButton onClick={onExport} />
                <CreateButton onClick={onCreate} />
            </Space>
        </div>
    )
}

export default VoucherToolbar
