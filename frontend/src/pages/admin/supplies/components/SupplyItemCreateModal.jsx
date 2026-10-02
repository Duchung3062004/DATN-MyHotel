import React, { useEffect, useMemo } from 'react'
import { Modal, Form, Input, Button, AutoComplete, Spin, Select, Tag } from 'antd'
import { useTranslation } from 'react-i18next'

const SUPPLY_ITEM_TYPES = ['PRODUCT', 'SERVICE', 'FEE']

const itemTypeTagColor = {
    PRODUCT: 'blue',
    SERVICE: 'green',
    FEE: 'orange'
}

const toAutoCompleteOptions = (items) =>
    (items || []).map((text) => ({
        value: text,
        label: text
    }))

const SupplyItemCreateModal = ({
    open,
    onClose,
    onSubmit,
    loading,
    categories = [],
    units = [],
    selectListLoading = false,
    /** When set, modal is in edit mode for this supply-item record */
    editingSupplyItem = null
}) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const isEdit = Boolean(editingSupplyItem?.id)

    const categoryOptions = useMemo(() => toAutoCompleteOptions(categories), [categories])
    const unitOptions = useMemo(() => toAutoCompleteOptions(units), [units])

    const filterOption = (inputValue, option) =>
        String(option?.value ?? '')
            .toLowerCase()
            .includes(String(inputValue ?? '').toLowerCase())

    useEffect(() => {
        if (!open) {
            form.resetFields()
            return
        }
        if (isEdit && editingSupplyItem) {
            form.setFieldsValue({
                itemType: editingSupplyItem.itemType || 'PRODUCT',
                name: editingSupplyItem.name,
                category: editingSupplyItem.category,
                unit: editingSupplyItem.unit
            })
            return
        }
        form.setFieldsValue({ itemType: 'PRODUCT' })
    }, [open, isEdit, editingSupplyItem, form])

    const itemTypeOptions = useMemo(
        () =>
            SUPPLY_ITEM_TYPES.map((value) => ({
                value,
                label: (
                    <span className="inline-flex items-center gap-2 flex-wrap">
                        <Tag color={itemTypeTagColor[value]}>{value}</Tag>
                        <span className="text-gray-800 dark:text-gray-100">
                            {t(`admin.hotelItems.itemType.${value}`)}
                        </span>
                    </span>
                )
            })),
        [t]
    )

    const modalTitle = isEdit ? t('warehouse.supplyCreate.editTitle') : t('warehouse.supplyCreate.title')
    const submitLabel = isEdit ? t('common.save') : t('warehouse.supplyCreate.submit')

    return (
        <Modal
            title={modalTitle}
            open={open}
            onCancel={onClose}
            footer={[
                <Button key="cancel" onClick={onClose}>
                    {t('common.cancel')}
                </Button>,
                <Button key="submit" type="primary" loading={loading} onClick={() => form.submit()}>
                    {submitLabel}
                </Button>
            ]}
            destroyOnHidden
            width={520}
        >
            <Form form={form} layout="vertical" onFinish={onSubmit} requiredMark="optional">
                <Form.Item
                    name="itemType"
                    label={t('warehouse.supplyCreate.itemType')}
                    rules={[{ required: true, message: t('warehouse.supplyCreate.itemTypeRequired') }]}
                >
                    <Select
                        placeholder={t('warehouse.supplyCreate.itemTypePlaceholder')}
                        options={itemTypeOptions}
                        optionLabelProp="value"
                        labelRender={(props) => {
                            const value = props.value
                            if (!value) return null
                            return (
                                <span className="inline-flex items-center gap-2">
                                    <Tag color={itemTypeTagColor[value]}>{value}</Tag>
                                    <span>{t(`admin.hotelItems.itemType.${value}`)}</span>
                                </span>
                            )
                        }}
                    />
                </Form.Item>
                <Form.Item
                    name="name"
                    label={t('warehouse.exportColumns.name')}
                    rules={[{ required: true, message: t('warehouse.supplyCreate.nameRequired') }]}
                >
                    <Input placeholder={t('warehouse.supplyCreate.namePlaceholder')} />
                </Form.Item>
                <Form.Item name="category" label={t('warehouse.exportColumns.category')}>
                    <AutoComplete
                        options={categoryOptions}
                        placeholder={t('warehouse.supplyCreate.categoryPlaceholder')}
                        allowClear
                        filterOption={filterOption}
                        notFoundContent={selectListLoading ? <Spin size="small" /> : null}
                    />
                </Form.Item>
                <Form.Item
                    name="unit"
                    label={t('warehouse.exportColumns.unit')}
                    rules={[{ required: true, message: t('warehouse.supplyCreate.unitRequired') }]}
                >
                    <AutoComplete
                        options={unitOptions}
                        placeholder={t('warehouse.supplyCreate.unitPlaceholder')}
                        allowClear
                        filterOption={filterOption}
                        notFoundContent={selectListLoading ? <Spin size="small" /> : null}
                    />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default SupplyItemCreateModal
