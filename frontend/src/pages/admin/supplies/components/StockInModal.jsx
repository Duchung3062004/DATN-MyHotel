import React, { useEffect, useMemo, useState, useCallback } from 'react'
import { Modal, Form, InputNumber, DatePicker, Input, Table, Spin, Alert, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import dayjs from 'dayjs'
import HotelSelect from '@components/select/HotelSelect'
import { useGetHotelItemsByHotelId } from '../../hotel-items/hooks'
import { useGetInventories } from '../hooks'

const itemTypeTagColor = {
    PRODUCT: 'blue',
    SERVICE: 'green',
    FEE: 'orange'
}

/** Key for quantity state: real inventory id, or pending stock-in for PRODUCT without inventory yet */
const getQtyStorageKey = (record) => {
    if (record.itemType !== 'PRODUCT') return null
    if (record.inventoryId) return record.inventoryId
    if (record.supplyItemId) return `pending:${record.supplyItemId}`
    return null
}

const StockInModal = ({ open, onClose, onSubmit, loading }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const hotelId = Form.useWatch('hotelId', form)
    const [qtyByKey, setQtyByKey] = useState({})

    const { data: hotelItemsData, isLoading: loadingHotelItems } = useGetHotelItemsByHotelId(hotelId, {
        enabled: open && !!hotelId,
        limit: 100
    })

    const { data: inventoriesData, isLoading: loadingInv } = useGetInventories(
        { page: 1, limit: 100, hotelId },
        { enabled: open && !!hotelId }
    )

    useEffect(() => {
        if (!open) {
            form.resetFields()
            setQtyByKey({})
            return
        }
        form.setFieldsValue({
            transaction_date: dayjs()
        })
    }, [open, form])

    useEffect(() => {
        setQtyByKey({})
    }, [hotelId])

    const mergedRows = useMemo(() => {
        const hotelItems = (hotelItemsData?.items ?? []).filter((hi) => hi.isActive !== false)
        const inventories = inventoriesData?.items ?? []
        const invBySupply = new Map()
        inventories.forEach((inv) => {
            const sid = inv.supplyItemId ?? inv.supplyItem?.id
            if (sid) invBySupply.set(sid, inv)
        })

        return hotelItems.map((hi) => {
            const sid = hi.supplyItemId
            const inv = sid ? invBySupply.get(sid) : null
            const inventoryId = inv?.id ?? null
            const itemType = hi.supplyItem?.itemType ?? 'PRODUCT'
            return {
                key: inventoryId || `hotel-item-${hi.id}`,
                hotelItemId: hi.id,
                supplyItemId: sid,
                inventoryId,
                itemType,
                name: hi.supplyItem?.name ?? '—',
                unit: hi.supplyItem?.unit ?? '—',
                category: hi.supplyItem?.category ?? '—',
                currentQty: inv != null ? Number(inv.quantity ?? 0) : 0,
                location: inv?.location ?? '—'
            }
        })
    }, [hotelItemsData?.items, inventoriesData?.items])

    const handleQtyChange = useCallback((storageKey, value) => {
        if (!storageKey) return
        setQtyByKey((prev) => ({
            ...prev,
            [storageKey]: value
        }))
    }, [])

    const columns = useMemo(
        () => [
            {
                title: t('warehouse.exportColumns.name'),
                dataIndex: 'name',
                key: 'name',
                ellipsis: true
            },
            {
                title: t('warehouse.stockIn.columnItemType'),
                key: 'itemType',
                width: 130,
                render: (_, record) => {
                    const ty = record.itemType
                    if (!ty) return '—'
                    return (
                        <Tag color={itemTypeTagColor[ty] ?? 'default'}>
                            {t(`admin.hotelItems.itemType.${ty}`, ty)}
                        </Tag>
                    )
                }
            },
            {
                title: t('warehouse.exportColumns.category'),
                dataIndex: 'category',
                key: 'category',
                width: 120,
                ellipsis: true
            },
            {
                title: t('warehouse.exportColumns.unit'),
                dataIndex: 'unit',
                key: 'unit',
                width: 88
            },
            {
                title: t('warehouse.stockIn.currentStock'),
                dataIndex: 'currentQty',
                key: 'currentQty',
                width: 110
            },
            {
                title: t('warehouse.exportColumns.location'),
                dataIndex: 'location',
                key: 'location',
                width: 120,
                ellipsis: true
            },
            {
                title: t('warehouse.stockIn.quantityIn'),
                key: 'qtyIn',
                width: 150,
                render: (_, record) => {
                    if (record.itemType !== 'PRODUCT') {
                        return <span className="text-gray-400 dark:text-gray-500">—</span>
                    }
                    const storageKey = getQtyStorageKey(record)
                    if (!storageKey) {
                        return <span className="text-gray-400 dark:text-gray-500">—</span>
                    }
                    return (
                        <InputNumber
                            min={0}
                            className="w-full"
                            value={qtyByKey[storageKey] ?? null}
                            onChange={(v) => handleQtyChange(storageKey, v)}
                            placeholder={t('warehouse.stockIn.quantityPlaceholder')}
                        />
                    )
                }
            }
        ],
        [t, qtyByKey, handleQtyChange]
    )

    const handleOk = async () => {
        try {
            const values = await form.validateFields()
            const hid = values.hotelId
            const lines = []

            for (const r of mergedRows) {
                if (r.itemType !== 'PRODUCT') continue
                const storageKey = getQtyStorageKey(r)
                if (!storageKey) continue
                const quantity = Number(qtyByKey[storageKey] ?? 0)
                if (quantity <= 0) continue
                lines.push({
                    inventoryId: r.inventoryId,
                    supplyItemId: r.supplyItemId,
                    hotelId: hid,
                    quantity,
                    needsCreateInventory: !r.inventoryId
                })
            }

            if (lines.length === 0) {
                toast.warning(t('warehouse.messages.stockInNothing'))
                return
            }

            await onSubmit({
                transaction_date: values.transaction_date,
                notes: values.notes,
                lines
            })
        } catch {
            /* validation */
        }
    }

    const isTableLoading = loadingHotelItems || loadingInv

    return (
        <Modal
            title={t('warehouse.actions.stockIn')}
            open={open}
            onCancel={onClose}
            onOk={handleOk}
            okButtonProps={{ loading }}
            okText={t('warehouse.stockIn.submit')}
            cancelText={t('common.cancel')}
            width={1020}
            destroyOnClose
        >
            <Form form={form} layout="vertical" requiredMark="optional">
                <Form.Item
                    name="hotelId"
                    label={t('warehouse.exportColumns.hotel')}
                    rules={[{ required: true, message: t('warehouse.stockIn.hotelRequired') }]}
                >
                    <HotelSelect placeholder={t('warehouse.filterHotel')} />
                </Form.Item>

                {!hotelId && (
                    <Alert type="info" showIcon className="mb-4" message={t('warehouse.stockIn.selectHotelFirst')} />
                )}

                {hotelId && isTableLoading && (
                    <div className="flex justify-center py-12">
                        <Spin />
                    </div>
                )}

                {hotelId && !isTableLoading && (
                    <>
                        {mergedRows.length === 0 ? (
                            <Alert type="warning" showIcon className="mb-4" message={t('warehouse.stockIn.noHotelItems')} />
                        ) : (
                            <Table
                                size="small"
                                rowKey="key"
                                columns={columns}
                                dataSource={mergedRows}
                                pagination={false}
                                scroll={{ x: 960 }}
                                className="mb-4"
                            />
                        )}
                    </>
                )}

                <Form.Item
                    name="transaction_date"
                    label={t('warehouse.exportColumns.date')}
                    rules={[{ required: true, message: t('warehouse.stockIn.dateRequired') }]}
                >
                    <DatePicker showTime className="w-full" format="DD/MM/YYYY HH:mm" />
                </Form.Item>
                <Form.Item name="notes" label={t('warehouse.stockIn.notes')}>
                    <Input.TextArea rows={2} placeholder={t('warehouse.stockIn.notesPlaceholder')} />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default StockInModal
