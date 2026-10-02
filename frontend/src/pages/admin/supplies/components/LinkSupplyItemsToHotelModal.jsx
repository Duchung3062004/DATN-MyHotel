import React, { useMemo, useEffect, useState, useCallback } from 'react'
import { Modal, Table, InputNumber, Empty, Spin, Tag, Alert } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import HotelSelect from '@components/select/HotelSelect'

const formatVnd = (v) => (v == null || v === '' ? '' : `${v}`.replace(/\B(?=(\d{3})+(?!\d))/g, ','))
const parseVnd = (v) => {
    if (v == null || v === '') return undefined
    const n = Number(String(v).replace(/\s|,/g, ''))
    return Number.isFinite(n) ? n : undefined
}

const LinkSupplyItemsToHotelModal = ({
    open,
    onClose,
    hotelId,
    onHotelIdChange,
    rows,
    loading,
    submitting,
    onSubmit
}) => {
    const { t } = useTranslation()
    const [selectedRowKeys, setSelectedRowKeys] = useState([])
    const [linePrices, setLinePrices] = useState({})

    useEffect(() => {
        if (!open) {
            setSelectedRowKeys([])
            setLinePrices({})
        }
    }, [open])

    useEffect(() => {
        setSelectedRowKeys([])
        setLinePrices({})
    }, [hotelId])

    const updateLine = useCallback((supplyItemId, field, value) => {
        setLinePrices((prev) => ({
            ...prev,
            [supplyItemId]: {
                ...prev[supplyItemId],
                [field]: value
            }
        }))
    }, [])

    const onSelectionChange = useCallback((keys) => {
        setSelectedRowKeys(keys)
        setLinePrices((prev) => {
            const next = { ...prev }
            keys.forEach((id) => {
                if (!next[id]) {
                    next[id] = { sellPrice: undefined, costPrice: undefined }
                }
            })
            Object.keys(next).forEach((id) => {
                if (!keys.includes(id)) delete next[id]
            })
            return next
        })
    }, [])

    const rowSelection = {
        selectedRowKeys,
        onChange: onSelectionChange,
        preserveSelectedRowKeys: true
    }

    const columns = useMemo(
        () => [
            {
                title: t('warehouse.exportColumns.name'),
                dataIndex: 'name',
                key: 'name',
                ellipsis: true,
                width: 160,
                render: (v) => v || '—'
            },
            {
                title: t('warehouse.exportColumns.category'),
                dataIndex: 'category',
                key: 'category',
                width: 100,
                ellipsis: true,
                render: (v) => v || '—'
            },
            {
                title: t('warehouse.exportColumns.unit'),
                dataIndex: 'unit',
                key: 'unit',
                width: 72,
                render: (v) => v || '—'
            },
            {
                title: t('warehouse.linkHotelProducts.columnItemType'),
                key: 'itemType',
                width: 100,
                render: (_, record) => {
                    const ty = record.itemType
                    if (!ty) return '—'
                    return <Tag>{t(`admin.hotelItems.itemType.${ty}`, ty)}</Tag>
                }
            },
            {
                title: t('warehouse.linkHotelProducts.rowSellPrice'),
                key: 'sellPrice',
                width: 140,
                render: (_, record) => {
                    const id = record.id
                    const selected = selectedRowKeys.includes(id)
                    const val = linePrices[id]?.sellPrice
                    return (
                        <InputNumber
                            className="w-full min-w-[120px]"
                            min={0}
                            disabled={!selected}
                            value={val}
                            formatter={formatVnd}
                            parser={parseVnd}
                            onChange={(v) => updateLine(id, 'sellPrice', v)}
                            placeholder={selected ? t('warehouse.linkHotelProducts.rowSellPlaceholder') : undefined}
                        />
                    )
                }
            },
            {
                title: t('warehouse.linkHotelProducts.rowCostPrice'),
                key: 'costPrice',
                width: 140,
                render: (_, record) => {
                    const id = record.id
                    const selected = selectedRowKeys.includes(id)
                    const val = linePrices[id]?.costPrice
                    return (
                        <InputNumber
                            className="w-full min-w-[120px]"
                            min={0}
                            disabled={!selected}
                            value={val}
                            formatter={formatVnd}
                            parser={parseVnd}
                            onChange={(v) => updateLine(id, 'costPrice', v)}
                            placeholder={selected ? t('warehouse.linkHotelProducts.rowCostPlaceholder') : undefined}
                        />
                    )
                }
            }
        ],
        [t, selectedRowKeys, linePrices, updateLine]
    )

    const handleOk = useCallback(async () => {
        if (!hotelId) {
            toast.warning(t('warehouse.linkHotelProducts.hotelRequired'))
            return
        }
        if (!selectedRowKeys.length) {
            toast.warning(t('warehouse.linkHotelProducts.noneSelected'))
            return
        }
        for (const id of selectedRowKeys) {
            const sp = linePrices[id]?.sellPrice
            if (sp === undefined || sp === null || Number(sp) < 0) {
                toast.warning(t('warehouse.linkHotelProducts.rowSellPriceRequired'))
                return
            }
        }
        try {
            const items = selectedRowKeys.map((supplyItemId) => {
                const line = linePrices[supplyItemId] || {}
                const cost = line.costPrice
                return {
                    supplyItemId,
                    sellPrice: Number(line.sellPrice),
                    costPrice: cost === undefined || cost === null || cost === '' ? null : Number(cost)
                }
            })
            await onSubmit({ hotelId, items })
        } catch {
            /* error toast in parent */
        }
    }, [hotelId, selectedRowKeys, linePrices, onSubmit, t])

    return (
        <Modal
            title={t('warehouse.linkHotelProducts.title')}
            open={open}
            onCancel={onClose}
            onOk={handleOk}
            okText={t('warehouse.linkHotelProducts.submit')}
            cancelText={t('common.cancel')}
            confirmLoading={submitting}
            width={1040}
            destroyOnClose
        >
            <div className="mb-4">
                <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                    {t('warehouse.linkHotelProducts.description')}
                </div>
                <div className="max-w-md">
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-200 mb-1">
                        {t('warehouse.linkHotelProducts.hotelLabel')}
                    </label>
                    <HotelSelect
                        value={hotelId}
                        onChange={(id) => onHotelIdChange(id ?? undefined)}
                        placeholder={t('warehouse.linkHotelProducts.hotelPlaceholder')}
                        style={{ width: '100%' }}
                    />
                </div>
            </div>

            {!hotelId ? (
                <Empty description={t('warehouse.linkHotelProducts.selectHotelInModal')} />
            ) : loading ? (
                <div className="flex justify-center py-12">
                    <Spin />
                </div>
            ) : rows.length === 0 ? (
                <Empty description={t('warehouse.linkHotelProducts.empty')} />
            ) : (
                <>
                    <Alert
                        type="info"
                        showIcon
                        className="mb-3 dark:bg-blue-900/20"
                        message={t('warehouse.linkHotelProducts.hint')}
                    />
                    <Table
                        rowKey="id"
                        size="small"
                        columns={columns}
                        dataSource={rows}
                        rowSelection={rowSelection}
                        pagination={{ pageSize: 8 }}
                        scroll={{ x: 980 }}
                    />
                </>
            )}
        </Modal>
    )
}

export default LinkSupplyItemsToHotelModal
