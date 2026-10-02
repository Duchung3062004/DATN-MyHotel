import React, { useMemo } from 'react'
import { Table, Space, Button, Tooltip, Popconfirm } from 'antd'
import { EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'

const InventoryTable = ({ rows, loading, pagination, onPageChange, onView, onEdit, onDelete }) => {
    const { t } = useTranslation()

    const columns = useMemo(
        () => [
            {
                title: t('warehouse.exportColumns.supplyItem'),
                key: 'supplyItem',
                render: (_, r) => r.supplyItem?.name || r.supplyItemName || '—'
            },
            {
                title: t('warehouse.exportColumns.hotel'),
                key: 'hotel',
                render: (_, r) => r.hotel?.name || '—'
            },
            { title: t('warehouse.exportColumns.location'), dataIndex: 'location', key: 'location' },
            {
                title: t('warehouse.exportColumns.quantity'),
                dataIndex: 'quantity',
                key: 'quantity',
                width: 120
            },
            {
                title: t('warehouse.table.actions'),
                key: 'actions',
                width: 140,
                fixed: 'right',
                render: (_, record) => (
                    <Space>
                        <Tooltip title={t('common.view')}>
                            <Button
                                variant="solid"
                                color="primary"
                                icon={<EyeOutlined />}
                                onClick={() => onView(record)}
                            />
                        </Tooltip>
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
                                title={t('warehouse.confirm.deleteInventory')}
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
        [t, onView, onEdit, onDelete]
    )

    return (
        <Table
            columns={columns}
            dataSource={rows}
            rowKey="id"
            loading={loading}
            scroll={{ x: 980 }}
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

export default InventoryTable
