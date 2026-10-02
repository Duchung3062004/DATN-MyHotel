import React from 'react'
import { Button, Input, Select, Space } from 'antd'
import { useTranslation } from 'react-i18next'
import { SearchOutlined, ExportOutlined, ReloadOutlined, PlusOutlined } from '@ant-design/icons'
import { CreateButton, ExportButton, RefreshButton } from '@/components/button/ActionButton'

const { Search } = Input

const UserToolbar = ({ searchText, setSearchText, roleFilter, setRoleFilter, roleOptions, onCreate, onRefresh, onExport }) => {
    const { t } = useTranslation()

    return (
        <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center mb-6 space-y-4 sm:space-y-0">
            <div className="flex flex-col sm:flex-row space-y-2 sm:space-y-0 sm:space-x-4">
                <Search
                    placeholder={t('admin.users.filters.searchPlaceholder')}
                    allowClear
                    style={{ width: 300 }}
                    value={searchText}
                    onChange={(e) => setSearchText(e.target.value)}
                    prefix={<SearchOutlined />}
                />
                <Select
                    placeholder={t('admin.users.filters.rolePlaceholder')}
                    style={{ width: 160 }}
                    value={roleFilter}
                    onChange={setRoleFilter}
                    options={[
                        { label: t('admin.users.filters.allRoles'), value: 'all' },
                        ...(roleOptions ?? [])
                    ]}
                />
            </div>

            <Space>
                <RefreshButton
                    onClick={onRefresh}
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

export default UserToolbar
