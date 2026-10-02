import React, { useMemo } from 'react'
import { Card, Table, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { FaExclamationTriangle } from 'react-icons/fa'

const { Text } = Typography

const LowInventoryTable = ({ items }) => {
    const { t } = useTranslation()

    const columns = useMemo(
        () => [
            {
                title: t('admin.dashboard.lowInventory.itemName'),
                dataIndex: 'name',
                key: 'name',
                ellipsis: true,
                render: (text) => (
                    <Text strong className="text-gray-900 dark:text-gray-100">
                        {text}
                    </Text>
                )
            },
            {
                title: t('admin.dashboard.lowInventory.quantity'),
                dataIndex: 'currentQuantity',
                key: 'currentQuantity',
                width: 110,
                align: 'right',
                render: (q) => (
                    <Text type="danger" className="tabular-nums font-semibold">
                        {q ?? 0}
                    </Text>
                )
            },
            {
                title: t('admin.dashboard.lowInventory.unit'),
                dataIndex: 'unit',
                key: 'unit',
                width: 100,
                responsive: ['sm']
            }
        ],
        [t]
    )

    return (
        <Card
            title={
                <span className="flex items-center gap-2 text-gray-900 dark:text-gray-100">
                    <FaExclamationTriangle className="text-lg text-amber-500" aria-hidden />
                    {t('admin.dashboard.lowInventory.title')}
                </span>
            }
            className="border border-gray-200 shadow-sm dark:border-gray-700"
        >
            <Table
                size="small"
                rowKey="supplyItemId"
                columns={columns}
                dataSource={items ?? []}
                pagination={{ pageSize: 8, size: 'small', showSizeChanger: false }}
                scroll={{ y: 320 }}
                locale={{ emptyText: t('admin.dashboard.lowInventory.empty') }}
            />
        </Card>
    )
}

export default LowInventoryTable
