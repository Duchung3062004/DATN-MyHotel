import React, { useEffect } from 'react'
import { Modal, Form, Input, InputNumber, DatePicker, Select } from 'antd'
import dayjs from 'dayjs'
import HotelSelect from '@components/select/HotelSelect'
import SupplyItemSelect from './SupplyItemSelect'

const WarehouseEditModal = ({ open, tab, record, onClose, onSubmit, loading }) => {
    const [form] = Form.useForm()

    useEffect(() => {
        if (!open || !record) {
            form.resetFields()
            return
        }

        if (tab === 'inventory') {
            form.setFieldsValue({
                hotelId: record.hotelId,
                supplyItemId: record.supplyItemId,
                location: record.location,
                quantity: record.quantity
            })
            return
        }

        if (tab === 'transactions') {
            form.setFieldsValue({
                hotelId: record.hotelId,
                supplyItemId: record.supplyItemId,
                quantity: record.quantity,
                transaction_type: record.transaction_type,
                transaction_date: record.transaction_date ? dayjs(record.transaction_date) : undefined,
                notes: record.notes
            })
            return
        }

    }, [open, record, tab, form])

    return (
        <Modal title="Edit record" open={open} onCancel={onClose} onOk={() => form.submit()} okButtonProps={{ loading }} destroyOnHidden>
            <Form form={form} layout="vertical" onFinish={onSubmit}>
                {(tab === 'inventory' || tab === 'transactions') && (
                    <>
                        <Form.Item label="Hotel" name="hotelId" rules={[{ required: true, message: 'Please select hotel' }]}>
                            <HotelSelect disabled={true} />
                        </Form.Item>
                        <Form.Item label="Supply Item" name="supplyItemId" rules={[{ required: true, message: 'Please select supply item' }]}>
                            <SupplyItemSelect disabled={true} />
                        </Form.Item>
                    </>
                )}

                {tab === 'inventory' && (
                    <>
                        <Form.Item label="Location" name="location">
                            <Input />
                        </Form.Item>
                        <Form.Item label="Quantity" name="quantity" rules={[{ required: true, message: 'Please enter quantity' }]}>
                            <InputNumber disabled={true} min={0} className="w-full" />
                        </Form.Item>
                    </>
                )}

                {tab === 'transactions' && (
                    <>
                        <Form.Item label="Type" name="transaction_type" rules={[{ required: true, message: 'Please select type' }]}>
                            <Select options={[{ value: 'IN', label: 'IN' }, { value: 'OUT', label: 'OUT' }]} />
                        </Form.Item>
                        <Form.Item label="Quantity" name="quantity" rules={[{ required: true, message: 'Please enter quantity' }]}>
                            <InputNumber min={1} className="w-full" />
                        </Form.Item>
                        <Form.Item label="Date" name="transaction_date" rules={[{ required: true, message: 'Please select date' }]}>
                            <DatePicker showTime className="w-full" />
                        </Form.Item>
                        <Form.Item label="Notes" name="notes">
                            <Input.TextArea rows={3} />
                        </Form.Item>
                    </>
                )}

            </Form>
        </Modal>
    )
}

export default WarehouseEditModal
