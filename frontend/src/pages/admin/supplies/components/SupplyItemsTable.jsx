import React, { useMemo } from 'react'
import { Table, Space, Button, Tooltip, Popconfirm } from 'antd'
import { EyeOutlined, EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'

const SupplyItemsTable = ({ rows, loading, pagination, onPageChange, onEdit, onDelete }) => {
    const { t } = useTranslation()

    const columns = useMemo(
        () => [
            { title: t('warehouse.exportColumns.name'), dataIndex: 'name', key: 'name' },
            { title: t('warehouse.exportColumns.category'), dataIndex: 'category', key: 'category' },
            { title: t('warehouse.exportColumns.unit'), dataIndex: 'unit', key: 'unit', width: 120 },
            {
                title: t('warehouse.table.actions'),
                key: 'actions',
                width: 180,
                fixed: 'right',
                render: (_, record) => (
                    <Space>
                        {/* {onView ? (
                            <Tooltip title={t('common.view')}>
                                <Button
                                    variant="solid"
                                    color="primary"
                                    icon={<EyeOutlined />}
                                    onClick={() => onView(record)}
                                />
                            </Tooltip>
                        ) : null} */}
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
                                title={t('warehouse.confirm.deleteSupplyItem')}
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
            scroll={{ x: 900 }}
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

export default SupplyItemsTable
