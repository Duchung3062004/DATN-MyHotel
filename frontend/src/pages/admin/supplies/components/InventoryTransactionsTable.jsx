import React, { useMemo } from 'react'
import { Table, Space, Button, Tooltip, Popconfirm, Tag } from 'antd'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'

const InventoryTransactionsTable = ({ rows, loading, pagination, onPageChange, onEdit, onDelete }) => {
    const { t } = useTranslation()

    const columns = useMemo(
        () => [
            {
                title: t('warehouse.exportColumns.supplyItem'),
                key: 'supplyItem',
                render: (_, r) => r?.inventory?.supplyItem?.name || '—'
            },
            {
                title: t('warehouse.exportColumns.hotel'),
                key: 'hotel',
                render: (_, r) => r?.inventory?.hotel?.name || '—'
            },
            {
                title: t('warehouse.exportColumns.type'),
                key: 'transaction_type',
                dataIndex: 'transaction_type',
                width: 100,
                render: (value) => <Tag color={value === 'IN' ? 'success' : 'volcano'}>{value}</Tag>
            },
            {
                title: t('warehouse.exportColumns.quantity'),
                dataIndex: 'quantity',
                key: 'quantity',
                width: 120
            },
            {
                title: t('warehouse.exportColumns.date'),
                key: 'transaction_date',
                render: (_, r) =>
                    r.transaction_date ? new Date(r.transaction_date).toLocaleString() : '—'
            },
            {
                title: t('warehouse.exportColumns.bookingChargeId'),
                key: 'bookingChargeId',
                width: 120,
                ellipsis: true,
                render: (_, r) =>
                    r.bookingChargeId ? (
                        <span className="font-mono text-xs text-gray-700 dark:text-gray-300">{r.bookingChargeId.slice(0, 8)}…</span>
                    ) : (
                        '—'
                    )
            },
            {
                title: t('warehouse.table.actions'),
                key: 'actions',
                width: 100,
                fixed: 'right',
                render: (_, record) => (
                    <Space>
                        <Tooltip title={t('common.edit')}>
                            <Button
                                variant="solid"
                                color="orange"
                                icon={<EditOutlined />}
                                onClick={() => onEdit(record)}
                            />
                        </Tooltip>
                        <Tooltip title={t('common.delete')}>
                            <Popconfirm
                                title={t('warehouse.confirm.deleteTransaction')}
                                onConfirm={() => onDelete(record.id)}
                                okText={t('common.confirm')}
                                cancelText={t('common.cancel')}
                            >
                                <Button variant="solid" color="danger" icon={<DeleteOutlined />} />
                            </Popconfirm>
                        </Tooltip>
                    </Space>
                )
            }
        ],
        [t, onEdit, onDelete]
    )

    return (
        <Table
            columns={columns}
            dataSource={rows}
            rowKey="id"
            loading={loading}
            scroll={{ x: 1280 }}
            pagination={{
                current: pagination?.currentPage || 1,
                total: pagination?.totalItems || rows.length,
                pageSize: pagination?.itemsPerPage || 10,
                showSizeChanger: true,
                pageSizeOptions: ['10', '20', '50'],
                onChange: onPageChange
            }}
        />
    )
}

export default InventoryTransactionsTable
