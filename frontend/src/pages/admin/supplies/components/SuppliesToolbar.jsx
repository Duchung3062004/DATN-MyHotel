import React, { useMemo } from 'react'
import { Button, Input, Space } from 'antd'
import { SearchOutlined, ReloadOutlined, ExportOutlined, PlusOutlined, AppstoreAddOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'
import HotelSelect from '@components/select/HotelSelect'

const { Search } = Input

const getPrimaryActions = (activeTab) => {
    if (activeTab === 'items') {
        return [{ labelKey: 'warehouse.actions.addSupplyItem', actionKey: 'supply-create', icon: 'plus' }]
    }
    if (activeTab === 'inventory') {
        return [
            { labelKey: 'warehouse.actions.stockIn', actionKey: 'stock-in', icon: 'plus', variant: 'primary' },
            {
                labelKey: 'warehouse.actions.addHotelProducts',
                actionKey: 'link-hotel-products',
                icon: 'appstore'
            }
        ]
    }
    return []
}

const SuppliesToolbar = ({
    activeTab,
    searchText,
    onSearchChange,
    hotelFilter,
    onHotelFilterChange,
    onRefresh,
    refreshLoading,
    onExport,
    onPrimaryAction
}) => {
    const { t } = useTranslation()
    const primaryActions = useMemo(() => getPrimaryActions(activeTab), [activeTab])

    const renderActionIcon = (icon) => {
        if (icon === 'appstore') return <AppstoreAddOutlined />
        return <PlusOutlined />
    }

    return (
        <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
            <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                <Search
                    placeholder={t('warehouse.searchPlaceholder')}
                    allowClear
                    style={{ width: 300 }}
                    value={searchText}
                    onChange={(e) => onSearchChange(e.target.value)}
                    prefix={<SearchOutlined />}
                />
                <HotelSelect
                    style={{ width: 220 }}
                    placeholder={t('warehouse.filterHotel')}
                    value={hotelFilter}
                    onChange={(hotelId) => onHotelFilterChange(hotelId ?? undefined)}
                />
            </div>
            <Space wrap>
                <Button
                    variant="solid"
                    color="green"
                    icon={<ReloadOutlined />}
                    onClick={onRefresh}
                    loading={refreshLoading}
                >
                    {t('warehouse.refresh')}
                </Button>
                <Button variant="solid" color="purple" icon={<ExportOutlined />} onClick={onExport}>
                    {t('warehouse.exportFile')}
                </Button>
                {primaryActions.map((action) => (
                    <Button
                        key={action.actionKey}
                        type={action.variant === 'primary' ? 'primary' : 'default'}
                        variant={action.variant === 'primary' ? 'solid' : 'outlined'}
                        color={action.variant === 'primary' ? 'primary' : 'cyan'}
                        icon={renderActionIcon(action.icon)}
                        onClick={() => onPrimaryAction(action.actionKey)}
                    >
                        {t(action.labelKey)}
                    </Button>
                ))}
            </Space>
        </div>
    )
}

export default SuppliesToolbar
