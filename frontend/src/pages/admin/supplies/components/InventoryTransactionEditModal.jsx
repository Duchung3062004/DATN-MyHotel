import React, { useEffect } from 'react'
import { Modal, Form, InputNumber, DatePicker, Input, Select, Button } from 'antd'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'

const InventoryTransactionEditModal = ({ open, onClose, record, onSubmit, loading }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()

    useEffect(() => {
        if (!open || !record) {
            form.resetFields()
            return
        }
        form.setFieldsValue({
            transaction_type: record.transaction_type,
            quantity: record.quantity,
            transaction_date: record.transaction_date ? dayjs(record.transaction_date) : undefined,
            notes: record.notes ?? undefined
        })
    }, [open, record, form])

    return (
        <Modal
            title={t('warehouse.inventoryTransactionEdit.title')}
            open={open}
            onCancel={onClose}
            footer={[
                <Button key="cancel" onClick={onClose}>
                    {t('common.cancel')}
                </Button>,
                <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
                    {t('common.save')}
                </Button>
            ]}
            destroyOnClose
            width={520}
        >
            <Form form={form} layout="vertical" onFinish={onSubmit} requiredMark="optional">
                <Form.Item
                    name="transaction_type"
                    label={t('warehouse.exportColumns.type')}
                    rules={[{ required: true, message: t('warehouse.inventoryTransactionEdit.typeRequired') }]}
                >
                    <Select
                        options={[
                            { value: 'IN', label: 'IN' },
                            { value: 'OUT', label: 'OUT' }
                        ]}
                    />
                </Form.Item>
                <Form.Item
                    name="quantity"
                    label={t('warehouse.exportColumns.quantity')}
                    rules={[{ required: true, message: t('warehouse.inventoryTransactionEdit.quantityRequired') }]}
                >
                    <InputNumber min={1} className="w-full" />
                </Form.Item>
                <Form.Item
                    name="transaction_date"
                    label={t('warehouse.exportColumns.date')}
                    rules={[{ required: true, message: t('warehouse.inventoryTransactionEdit.dateRequired') }]}
                >
                    <DatePicker showTime className="w-full" format="DD/MM/YYYY HH:mm" />
                </Form.Item>
                <Form.Item name="notes" label={t('warehouse.stockIn.notes')}>
                    <Input.TextArea rows={3} placeholder={t('warehouse.stockIn.notesPlaceholder')} />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default InventoryTransactionEditModal
