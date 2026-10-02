import React, { useMemo } from 'react'
import { Modal, Descriptions, Spin, Alert, Table, Space, Button, Tooltip, Popconfirm, Tag } from 'antd'
import { EditOutlined, DeleteOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'

const InventoryDetailModal = ({
    open,
    onClose,
    loading,
    isError,
    onRetry,
    inventory,
    onEditTransaction,
    onDeleteTransaction,
    transactionActionPending
}) => {
    const { t } = useTranslation()

    const transactions = useMemo(() => {
        const list = inventory?.inventoryTransactions ?? []
        return [...list].sort((a, b) => {
            const da = a.transaction_date ? new Date(a.transaction_date).getTime() : 0
            const db = b.transaction_date ? new Date(b.transaction_date).getTime() : 0
            return db - da
        })
    }, [inventory?.inventoryTransactions])

    const columns = useMemo(
        () => [
            {
                title: t('warehouse.exportColumns.type'),
                dataIndex: 'transaction_type',
                key: 'transaction_type',
                width: 100,
                render: (value) => (
                    <Tag color={value === 'IN' ? 'success' : 'volcano'}>{value}</Tag>
                )
            },
            {
                title: t('warehouse.exportColumns.quantity'),
                dataIndex: 'quantity',
                key: 'quantity',
                width: 100
            },
            {
                title: t('warehouse.exportColumns.date'),
                key: 'transaction_date',
                render: (_, r) =>
                    r.transaction_date ? new Date(r.transaction_date).toLocaleString() : '—'
            },
            {
                title: t('warehouse.exportColumns.notes'),
                dataIndex: 'notes',
                key: 'notes',
                ellipsis: true,
                render: (v) => v || '—'
            },
            {
                title: t('warehouse.exportColumns.bookingChargeId'),
                key: 'bookingChargeId',
                width: 120,
                ellipsis: true,
                render: (_, r) =>
                    r.bookingChargeId ? (
                        <span className="font-mono text-xs">{r.bookingChargeId.slice(0, 8)}…</span>
                    ) : (
                        '—'
                    )
            },
            {
                title: t('warehouse.table.actions'),
                key: 'actions',
                width: 120,
                fixed: 'right',
                render: (_, record) => (
                    <Space>
                        <Tooltip title={t('common.edit')}>
                            <Button
                                variant="solid"
                                color="orange"
                                icon={<EditOutlined />}
                                disabled={transactionActionPending}
                                onClick={() => onEditTransaction(record)}
                            />
                        </Tooltip>
                        <Tooltip title={t('common.delete')}>
                            <Popconfirm
                                title={t('warehouse.confirm.deleteTransaction')}
                                onConfirm={() => onDeleteTransaction(record.id)}
                                okText={t('common.confirm')}
                                cancelText={t('common.cancel')}
                            >
                                <Button
                                    variant="solid"
                                    color="danger"
                                    icon={<DeleteOutlined />}
                                    loading={transactionActionPending}
                                />
                            </Popconfirm>
                        </Tooltip>
                    </Space>
                )
            }
        ],
        [t, onEditTransaction, onDeleteTransaction, transactionActionPending]
    )

    const supply = inventory?.supplyItem
    const hotel = inventory?.hotel

    return (
        <Modal
            title={t('warehouse.inventoryDetail.title')}
            open={open}
            onCancel={onClose}
            footer={[
                <Button key="close" type="primary" onClick={onClose}>
                    {t('warehouse.inventoryDetail.close')}
                </Button>
            ]}
            width={960}
            destroyOnClose
        >
            {loading && (
                <div className="flex justify-center py-16">
                    <Spin />
                </div>
            )}

            {!loading && isError && (
                <Alert
                    type="error"
                    showIcon
                    className="mb-4"
                    message={t('warehouse.inventoryDetail.loadError')}
                    action={
                        onRetry ? (
                            <Button size="small" onClick={() => onRetry()}>
                                {t('warehouse.refresh')}
                            </Button>
                        ) : null
                    }
                />
            )}

            {!loading && !isError && inventory && (
                <div className="space-y-6">
                    <div>
                        <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                            {t('warehouse.inventoryDetail.supplyItemSection')}
                        </h3>
                        <Descriptions
                            bordered
                            size="small"
                            column={{ xs: 1, sm: 2 }}
                            className="bg-white dark:bg-gray-900"
                        >
                            <Descriptions.Item label={t('warehouse.exportColumns.name')}>
                                {supply?.name ?? '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('warehouse.exportColumns.category')}>
                                {supply?.category ?? '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('warehouse.exportColumns.unit')}>
                                {supply?.unit ?? '—'}
                            </Descriptions.Item>
                        </Descriptions>
                    </div>

                    <div>
                        <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                            {t('warehouse.inventoryDetail.hotelSection')}
                        </h3>
                        <Descriptions
                            bordered
                            size="small"
                            column={{ xs: 1, sm: 2 }}
                            className="bg-white dark:bg-gray-900"
                        >
                            <Descriptions.Item label={t('warehouse.exportColumns.hotel')}>
                                {hotel?.name ?? '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('warehouse.inventoryDetail.phone')}>
                                {hotel?.phone ?? '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('warehouse.inventoryDetail.email')} span={2}>
                                {hotel?.email ?? '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('warehouse.inventoryDetail.address')} span={2}>
                                {hotel?.address ?? '—'}
                            </Descriptions.Item>
                        </Descriptions>
                    </div>

                    <div>
                        <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                            {t('warehouse.inventoryDetail.stockSection')}
                        </h3>
                        <Descriptions
                            bordered
                            size="small"
                            column={{ xs: 1, sm: 2 }}
                            className="bg-white dark:bg-gray-900"
                        >
                            <Descriptions.Item label={t('warehouse.exportColumns.quantity')}>
                                {inventory.quantity ?? '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('warehouse.inventoryDetail.minQuantity')}>
                                {inventory.minQuantity ?? '—'}
                            </Descriptions.Item>
                            <Descriptions.Item label={t('warehouse.exportColumns.location')} span={2}>
                                {inventory.location ?? '—'}
                            </Descriptions.Item>
                        </Descriptions>
                    </div>

                    <div>
                        <h3 className="mb-2 text-sm font-semibold text-gray-800 dark:text-gray-100">
                            {t('warehouse.inventoryDetail.transactionsSection')}
                        </h3>
                        {transactions.length === 0 ? (
                            <p className="text-sm text-gray-500 dark:text-gray-400">
                                {t('warehouse.inventoryDetail.noTransactions')}
                            </p>
                        ) : (
                            <Table
                                size="small"
                                rowKey="id"
                                columns={columns}
                                dataSource={transactions}
                                pagination={false}
                                scroll={{ x: 720 }}
                            />
                        )}
                    </div>
                </div>
            )}
        </Modal>
    )
}

export default InventoryDetailModal
