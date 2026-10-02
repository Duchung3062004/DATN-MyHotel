import React, { useEffect } from 'react'
import { Modal, Form, Input, Select, InputNumber, DatePicker, Switch, Button } from 'antd'
import { useTranslation } from 'react-i18next'
import dayjs from 'dayjs'
import HotelSelect from '@components/select/HotelSelect'

const { TextArea } = Input
const { RangePicker } = DatePicker

const VoucherFormModal = ({ visible, voucher, onClose, onSubmit, loading }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const isEditing = !!voucher
    const discountType = Form.useWatch('discountType', form)

    useEffect(() => {
        if (!visible) return

        if (voucher) {
            form.setFieldsValue({
                hotelId: voucher.hotelId || undefined,
                code: voucher.code,
                name: voucher.name,
                description: voucher.description,
                discountType: voucher.discountType,
                discountValue: Number(voucher.discountValue),
                maxDiscount: voucher.maxDiscount ? Number(voucher.maxDiscount) : undefined,
                minOrderAmount: voucher.minOrderAmount ? Number(voucher.minOrderAmount) : undefined,
                dateRange: (voucher.startAt && voucher.endAt)
                    ? [dayjs(voucher.startAt), dayjs(voucher.endAt)]
                    : undefined,
                usageLimit: voucher.usageLimit || undefined,
                perUserLimit: voucher.perUserLimit || undefined,
                appliesTo: voucher.appliesTo || 'TOTAL',
                isActive: voucher.isActive ?? true
            })
            return
        }

        form.resetFields()
        form.setFieldsValue({
            discountType: 'PERCENT',
            appliesTo: 'TOTAL',
            isActive: true
        })
    }, [visible, voucher, form])

    const handleFinish = (values) => {
        const payload = {
            hotelId: values.hotelId || null,
            code: values.code?.trim(),
            name: values.name?.trim() || null,
            description: values.description?.trim() || null,
            discountType: values.discountType,
            discountValue: values.discountValue,
            maxDiscount: values.discountType === 'PERCENT' ? (values.maxDiscount ?? null) : null,
            minOrderAmount: values.minOrderAmount ?? null,
            startAt: values.dateRange?.[0] ? values.dateRange[0].toISOString() : null,
            endAt: values.dateRange?.[1] ? values.dateRange[1].toISOString() : null,
            usageLimit: values.usageLimit ?? null,
            perUserLimit: values.perUserLimit ?? null,
            appliesTo: values.appliesTo,
            isActive: values.isActive
        }

        if (isEditing) {
            onSubmit({ id: voucher.id, ...payload })
            return
        }

        onSubmit(payload)
    }

    return (
        <Modal
            open={visible}
            title={isEditing ? t('admin.vouchers.form.editTitle') : t('admin.vouchers.form.createTitle')}
            onCancel={onClose}
            width={860}
            destroyOnClose
            footer={[
                <Button key="cancel" onClick={onClose}>
                    {t('admin.vouchers.form.cancel')}
                </Button>,
                <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
                    {t('admin.vouchers.form.submit')}
                </Button>
            ]}
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleFinish}
                requiredMark="optional"
            >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Form.Item
                        name="hotelId"
                        label={t('admin.vouchers.form.hotel')}
                    >
                        <HotelSelect placeholder={t('admin.vouchers.form.hotelPlaceholder')} />
                    </Form.Item>

                    <Form.Item
                        name="code"
                        label={t('admin.vouchers.form.code')}
                        rules={[
                            { required: true, message: t('admin.vouchers.form.codeRequired') },
                            { max: 30, message: t('admin.vouchers.form.codeMaxLength') }
                        ]}
                    >
                        <Input placeholder={t('admin.vouchers.form.codePlaceholder')} maxLength={30} />
                    </Form.Item>

                    <Form.Item
                        name="name"
                        label={t('admin.vouchers.form.name')}
                    >
                        <Input placeholder={t('admin.vouchers.form.namePlaceholder')} maxLength={120} />
                    </Form.Item>

                    <Form.Item
                        name="discountType"
                        label={t('admin.vouchers.form.discountType')}
                        rules={[{ required: true, message: t('admin.vouchers.form.discountTypeRequired') }]}
                    >
                        <Select
                            placeholder={t('admin.vouchers.form.discountTypePlaceholder')}
                            options={[
                                { value: 'PERCENT', label: t('admin.vouchers.discountType.percent') },
                                { value: 'FIXED', label: t('admin.vouchers.discountType.fixed') }
                            ]}
                        />
                    </Form.Item>

                    <Form.Item
                        name="discountValue"
                        label={t('admin.vouchers.form.discountValue')}
                        rules={[
                            { required: true, message: t('admin.vouchers.form.discountValueRequired') },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (value === undefined || value === null) return Promise.resolve()
                                    if (value <= 0) return Promise.reject(new Error(t('admin.vouchers.form.discountValuePositive')))
                                    if (getFieldValue('discountType') === 'PERCENT' && value > 100) {
                                        return Promise.reject(new Error(t('admin.vouchers.form.discountPercentMax')))
                                    }
                                    return Promise.resolve()
                                }
                            })
                        ]}
                    >
                        <InputNumber
                            className="w-full"
                            min={0}
                            step={discountType === 'PERCENT' ? 1 : 1000}
                            addonAfter={discountType === 'PERCENT' ? '%' : t('admin.vouchers.form.currency')}
                            placeholder={t('admin.vouchers.form.discountValuePlaceholder')}
                        />
                    </Form.Item>

                    {discountType === 'PERCENT' && (
                        <Form.Item
                            name="maxDiscount"
                            label={t('admin.vouchers.form.maxDiscount')}
                        >
                            <InputNumber
                                className="w-full"
                                min={0}
                                step={1000}
                                addonAfter={t('admin.vouchers.form.currency')}
                                placeholder={t('admin.vouchers.form.maxDiscountPlaceholder')}
                            />
                        </Form.Item>
                    )}

                    <Form.Item
                        name="minOrderAmount"
                        label={t('admin.vouchers.form.minOrderAmount')}
                    >
                        <InputNumber
                            className="w-full"
                            min={0}
                            step={1000}
                            addonAfter={t('admin.vouchers.form.currency')}
                            placeholder={t('admin.vouchers.form.minOrderAmountPlaceholder')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="appliesTo"
                        label={t('admin.vouchers.form.appliesTo')}
                        rules={[{ required: true, message: t('admin.vouchers.form.appliesToRequired') }]}
                    >
                        <Select
                            placeholder={t('admin.vouchers.form.appliesToPlaceholder')}
                            options={[
                                { value: 'TOTAL', label: t('admin.vouchers.appliesTo.total') },
                                { value: 'ROOM', label: t('admin.vouchers.appliesTo.room') },
                                { value: 'EXTRA', label: t('admin.vouchers.appliesTo.extra') }
                            ]}
                        />
                    </Form.Item>

                    <Form.Item
                        name="dateRange"
                        label={t('admin.vouchers.form.dateRange')}
                        rules={[
                            {
                                validator(_, value) {
                                    if (!value || value.length !== 2) return Promise.resolve()
                                    if (value[1].isBefore(value[0])) {
                                        return Promise.reject(new Error(t('admin.vouchers.form.dateRangeInvalid')))
                                    }
                                    if (!isEditing && value[1].isBefore(dayjs())) {
                                        return Promise.reject(
                                            new Error(t('admin.vouchers.form.dateRangeEndNotBeforeNow'))
                                        )
                                    }
                                    return Promise.resolve()
                                }
                            }
                        ]}
                    >
                        <RangePicker
                            className="w-full"
                            showTime
                            format="DD/MM/YYYY HH:mm"
                        />
                    </Form.Item>

                    <Form.Item
                        name="usageLimit"
                        label={t('admin.vouchers.form.usageLimit')}
                    >
                        <InputNumber
                            className="w-full"
                            min={1}
                            precision={0}
                            placeholder={t('admin.vouchers.form.usageLimitPlaceholder')}
                        />
                    </Form.Item>

                    <Form.Item
                        name="perUserLimit"
                        label={t('admin.vouchers.form.perUserLimit')}
                        dependencies={['usageLimit']}
                        rules={[
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    const usageLimit = getFieldValue('usageLimit')
                                    if (!value || !usageLimit) return Promise.resolve()
                                    if (value > usageLimit) {
                                        return Promise.reject(new Error(t('admin.vouchers.form.perUserLimitInvalid')))
                                    }
                                    return Promise.resolve()
                                }
                            })
                        ]}
                    >
                        <InputNumber
                            className="w-full"
                            min={1}
                            precision={0}
                            placeholder={t('admin.vouchers.form.perUserLimitPlaceholder')}
                        />
                    </Form.Item>
                </div>

                <Form.Item
                    name="description"
                    label={t('admin.vouchers.form.description')}
                    className="mt-2"
                >
                    <TextArea
                        rows={3}
                        maxLength={500}
                        placeholder={t('admin.vouchers.form.descriptionPlaceholder')}
                    />
                </Form.Item>

                <Form.Item
                    name="isActive"
                    label={t('admin.vouchers.form.isActive')}
                    valuePropName="checked"
                >
                    <Switch />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default VoucherFormModal
