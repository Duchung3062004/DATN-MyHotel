import React, { useEffect, useMemo } from 'react'
import { Drawer, Form, InputNumber, Button, Select, Switch, Divider, Typography, Table, Alert, Spin } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    ShoppingOutlined,
    DollarOutlined,
    HomeOutlined,
    SaveOutlined,
    CloseOutlined,
    InboxOutlined,
    ToolOutlined
} from '@ant-design/icons'
import { useGetHotelItemsByHotelId } from '../hooks'
import { useGetSupplyItems } from '../../supplies/hooks'

const { Title, Text } = Typography

const HotelItemFormDrawer = ({ visible, item, onClose, onSubmit, loading, hotelOptions }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const hotelId = Form.useWatch('hotelId', form)

    const isEditing = !!item

    const { data: hotelItemsData, isLoading: isOverviewLoading } = useGetHotelItemsByHotelId(hotelId, {
        enabled: visible && !!hotelId
    })

    const { data: supplyListData, isLoading: isSupplyListLoading } = useGetSupplyItems(
        { page: 1, limit: 100 },
        { enabled: visible }
    )

    const overviewRows = useMemo(() => hotelItemsData?.items ?? [], [hotelItemsData?.items])
    const allSupplyItems = useMemo(() => supplyListData?.items ?? [], [supplyListData?.items])

    const assignedSupplyIds = useMemo(() => {
        const ids = overviewRows.map((row) => row.supplyItemId).filter(Boolean)
        if (isEditing && item?.supplyItemId) {
            return ids.filter((id) => id !== item.supplyItemId)
        }
        return ids
    }, [overviewRows, isEditing, item?.supplyItemId])

    const supplySelectOptions = useMemo(() => {
        return allSupplyItems
            .filter((s) => !assignedSupplyIds.includes(s.id))
            .map((s) => ({
                value: s.id,
                label: `${s.name} · ${s.category ?? ''} (${s.unit ?? ''})`,
                supply: s
            }))
    }, [allSupplyItems, assignedSupplyIds])

    useEffect(() => {
        if (!visible) return

        if (item) {
            form.setFieldsValue({
                hotelId: item.hotelId,
                supplyItemId: item.supplyItemId,
                costPrice:
                    item.costPrice != null && item.costPrice !== ''
                        ? parseFloat(item.costPrice)
                        : undefined,
                sellPrice: parseFloat(item.sellPrice),
                isActive: item.isActive ?? true
            })
            return
        }

        form.resetFields()
        form.setFieldsValue({ isActive: true })
    }, [visible, item, form])

    const handleHotelChange = () => {
        if (!isEditing) {
            form.setFieldsValue({ supplyItemId: undefined })
        }
    }

    const handleFinish = (values) => {
        const payload = {
            hotelId: values.hotelId,
            supplyItemId: values.supplyItemId,
            sellPrice: String(values.sellPrice),
            costPrice:
                values.costPrice != null && values.costPrice !== ''
                    ? String(values.costPrice)
                    : null,
            isActive: values.isActive
        }
        if (isEditing) {
            onSubmit({ id: item.id, ...payload })
        } else {
            onSubmit(payload)
        }
    }

    const overviewColumns = useMemo(
        () => [
            {
                title: t('admin.hotelItems.form.overviewColSupply'),
                key: 'name',
                ellipsis: true,
                render: (_, record) => record.supplyItem?.name ?? '—'
            },
            {
                title: t('admin.hotelItems.table.itemType'),
                key: 'type',
                width: 100,
                render: (_, record) => {
                    const ty = record.supplyItem?.itemType
                    if (!ty) return '—'
                    return t(`admin.hotelItems.itemType.${ty}`)
                }
            },
            {
                title: t('admin.hotelItems.table.unit'),
                key: 'unit',
                width: 88,
                render: (_, record) => record.supplyItem?.unit ?? '—'
            },
            {
                title: t('admin.hotelItems.table.costPrice'),
                key: 'costPrice',
                width: 120,
                render: (_, record) => {
                    const v = record.costPrice
                    if (v == null || v === '') return '—'
                    const n = parseFloat(v)
                    return Number.isNaN(n)
                        ? '—'
                        : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
                }
            },
            {
                title: t('admin.hotelItems.table.sellPrice'),
                key: 'sellPrice',
                width: 120,
                render: (_, record) => {
                    const n = parseFloat(record.sellPrice)
                    return Number.isNaN(n)
                        ? '—'
                        : new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(n)
                }
            },
            {
                title: t('admin.hotelItems.table.status'),
                key: 'isActive',
                width: 96,
                render: (_, record) =>
                    t(`admin.hotelItems.status.${record.isActive ? 'active' : 'inactive'}`)
            }
        ],
        [t]
    )

    const supplyItemIdWatched = Form.useWatch('supplyItemId', form)
    const selectedSupply = useMemo(
        () => (supplyItemIdWatched ? allSupplyItems.find((s) => s.id === supplyItemIdWatched) ?? null : null),
        [allSupplyItems, supplyItemIdWatched]
    )
    const typeForLabel = selectedSupply?.itemType ?? item?.supplyItem?.itemType

    return (
        <Drawer
            title={
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-purple-100 dark:bg-purple-900/30 rounded-xl flex items-center justify-center">
                        <ShoppingOutlined className="text-xl text-purple-600" />
                    </div>
                    <div>
                        <Title level={5} className="mb-0!">
                            {isEditing
                                ? t('admin.hotelItems.form.editTitle')
                                : t('admin.hotelItems.form.createTitle')}
                        </Title>
                        <Text className="text-xs text-gray-500 dark:text-gray-400">
                            {t('admin.hotelItems.description')}
                        </Text>
                    </div>
                </div>
            }
            placement="right"
            width={900}
            open={visible}
            onClose={onClose}
            destroyOnHidden
            footer={
                <div className="flex justify-end gap-3 p-2">
                    <Button icon={<CloseOutlined />} onClick={onClose}>
                        {t('admin.hotelItems.form.cancel')}
                    </Button>
                    <Button
                        type="primary"
                        icon={<SaveOutlined />}
                        loading={loading}
                        onClick={() => form.submit()}
                        className="min-w-[120px]"
                        disabled={!hotelId}
                    >
                        {loading
                            ? isEditing
                                ? t('admin.hotelItems.form.updating')
                                : t('admin.hotelItems.form.creating')
                            : t('admin.hotelItems.form.submit')}
                    </Button>
                </div>
            }
        >
            <Form
                form={form}
                layout="vertical"
                onFinish={handleFinish}
                requiredMark="optional"
            >
                <Form.Item
                    name="hotelId"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <HomeOutlined className="text-blue-500" />
                            {t('admin.hotelItems.form.hotelId')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.hotelItems.form.hotelIdRequired') }]}
                >
                    <Select
                        placeholder={t('admin.hotelItems.form.hotelIdPlaceholder')}
                        size="large"
                        showSearch
                        optionFilterProp="label"
                        disabled={isEditing}
                        onChange={handleHotelChange}
                        options={(hotelOptions ?? []).map((h) => ({ value: h.id, label: h.name }))}
                    />
                </Form.Item>

                {!hotelId && (
                    <Alert
                        type="info"
                        showIcon
                        className="mb-4"
                        message={t('admin.hotelItems.form.selectHotelFirst')}
                    />
                )}

                {hotelId && (
                    <>
                        <Divider className="my-3!" />
                        <Title level={5} className="mt-0! mb-2!">
                            {t('admin.hotelItems.form.overviewTitle')}
                        </Title>
                        <Text type="secondary" className="block mb-2 text-sm">
                            {t('admin.hotelItems.form.overviewHint')}
                        </Text>
                        {isOverviewLoading ? (
                            <div className="flex justify-center py-8">
                                <Spin />
                            </div>
                        ) : (
                            <Table
                                size="small"
                                rowKey="id"
                                columns={overviewColumns}
                                dataSource={overviewRows}
                                pagination={false}
                                scroll={{ x: 640 }}
                                locale={{
                                    emptyText: t('admin.hotelItems.form.overviewEmpty')
                                }}
                                className="mb-4"
                            />
                        )}
                    </>
                )}

                <Divider className="my-3!" />

                <Form.Item
                    name="supplyItemId"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            {typeForLabel === 'PRODUCT' ? (
                                <InboxOutlined className="text-purple-500!" />
                            ) : typeForLabel === 'SERVICE' ? (
                                <ToolOutlined className="text-cyan-500!" />
                            ) : (
                                <DollarOutlined className="text-orange-500!" />
                            )}
                            {t('admin.hotelItems.form.supplyItemId')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.hotelItems.form.supplyItemIdRequired') }]}
                >
                    <Select
                        placeholder={t('admin.hotelItems.form.supplyItemIdPlaceholder')}
                        size="large"
                        showSearch
                        optionFilterProp="label"
                        loading={isSupplyListLoading}
                        disabled={!hotelId || isEditing}
                        options={supplySelectOptions}
                    />
                </Form.Item>

                {!isEditing && hotelId && supplySelectOptions.length === 0 && !isSupplyListLoading && (
                    <Alert type="warning" showIcon className="mb-4" message={t('admin.hotelItems.form.noSupplyLeft')} />
                )}

                <Divider className="my-3!" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Form.Item
                        name="costPrice"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <DollarOutlined className="text-gray-500" />
                                {t('admin.hotelItems.form.costPrice')}
                            </span>
                        }
                    >
                        <InputNumber
                            placeholder={t('admin.hotelItems.form.costPricePlaceholder')}
                            size="large"
                            className="rounded-lg w-full"
                            min={0}
                            step={1000}
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value.replace(/,/g, '')}
                            addonAfter="VND"
                        />
                    </Form.Item>

                    <Form.Item
                        name="sellPrice"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <DollarOutlined className="text-green-500" />
                                {t('admin.hotelItems.form.sellPrice')}
                            </span>
                        }
                        rules={[{ required: true, message: t('admin.hotelItems.form.sellPriceRequired') }]}
                    >
                        <InputNumber
                            placeholder={t('admin.hotelItems.form.sellPricePlaceholder')}
                            size="large"
                            className="rounded-lg w-full"
                            min={0}
                            step={1000}
                            formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                            parser={(value) => value.replace(/,/g, '')}
                            addonAfter="VND"
                        />
                    </Form.Item>
                </div>

                <Divider className="my-3!" />

                <Form.Item
                    name="isActive"
                    valuePropName="checked"
                    label={t('admin.hotelItems.form.isActive')}
                >
                    <Switch
                        checkedChildren={t('admin.hotelItems.status.active')}
                        unCheckedChildren={t('admin.hotelItems.status.inactive')}
                    />
                </Form.Item>
            </Form>
        </Drawer>
    )
}

export default HotelItemFormDrawer
