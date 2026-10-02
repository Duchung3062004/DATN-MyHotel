import React, { useEffect } from 'react'
import {
    Drawer,
    Form,
    Input,
    InputNumber,
    Button,
    Select,
    Divider,
    Typography
} from 'antd'
import { useTranslation } from 'react-i18next'
import {
    AppstoreOutlined,
    DollarOutlined,
    HomeOutlined,
    FileTextOutlined,
    SaveOutlined,
    CloseOutlined
} from '@ant-design/icons'

const { Title, Text } = Typography
const { TextArea } = Input

const RoomTypeFormDrawer = ({
    visible,
    roomType,
    onClose,
    onSubmit,
    loading,
    hotelOptions
}) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()

    const isEditing = !!roomType

    useEffect(() => {
        if (visible) {
            if (roomType) {
                form.setFieldsValue({
                    name: roomType.name,
                    description: roomType.description,
                    pricePerNight: parseFloat(roomType.pricePerNight),
                    hotelId: roomType.hotelId
                })
            } else {
                form.resetFields()
            }
        }
    }, [visible, roomType, form])

    const handleFinish = (values) => {
        const payload = {
            ...values,
            pricePerNight: String(values.pricePerNight)
        }
        if (isEditing) {
            onSubmit({ id: roomType.id, ...payload })
        } else {
            onSubmit(payload)
        }
    }

    return (
        <Drawer
            title={
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-indigo-100 dark:bg-indigo-900/30 rounded-xl flex items-center justify-center">
                        <AppstoreOutlined className="text-xl text-indigo-600" />
                    </div>
                    <div>
                        <Title level={5} className="mb-0!">
                            {isEditing
                                ? t('admin.roomTypes.form.editTitle')
                                : t('admin.roomTypes.form.createTitle')
                            }
                        </Title>
                        <Text className="text-xs text-gray-500 dark:text-gray-400">
                            {t('admin.roomTypes.description')}
                        </Text>
                    </div>
                </div>
            }
            placement="right"
            width={520}
            open={visible}
            onClose={onClose}
            destroyOnClose
            footer={
                <div className="flex justify-end gap-3 p-2">
                    <Button icon={<CloseOutlined />} onClick={onClose}>
                        {t('admin.roomTypes.form.cancel')}
                    </Button>
                    <Button
                        type="primary"
                        icon={<SaveOutlined />}
                        loading={loading}
                        onClick={() => form.submit()}
                        className="min-w-[120px]"
                    >
                        {loading
                            ? (isEditing ? t('admin.roomTypes.form.updating') : t('admin.roomTypes.form.creating'))
                            : t('admin.roomTypes.form.submit')
                        }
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
                {/* Hotel Select */}
                <Form.Item
                    name="hotelId"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <HomeOutlined className="text-blue-500" />
                            {t('admin.roomTypes.form.hotelId')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.roomTypes.form.hotelIdRequired') }]}
                >
                    <Select
                        placeholder={t('admin.roomTypes.form.hotelIdPlaceholder')}
                        size="large"
                        showSearch
                        optionFilterProp="label"
                        options={(hotelOptions ?? []).map(h => ({
                            value: h.id,
                            label: h.name
                        }))}
                    />
                </Form.Item>

                <Divider className="my-3!" />

                {/* Name */}
                <Form.Item
                    name="name"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <AppstoreOutlined className="text-indigo-500" />
                            {t('admin.roomTypes.form.name')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.roomTypes.form.nameRequired') }]}
                >
                    <Input
                        placeholder={t('admin.roomTypes.form.namePlaceholder')}
                        size="large"
                        className="rounded-lg"
                    />
                </Form.Item>

                {/* Description */}
                <Form.Item
                    name="description"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <FileTextOutlined className="text-cyan-500" />
                            {t('admin.roomTypes.form.description')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.roomTypes.form.descriptionRequired') }]}
                >
                    <TextArea
                        placeholder={t('admin.roomTypes.form.descriptionPlaceholder')}
                        rows={3}
                        className="rounded-lg"
                    />
                </Form.Item>

                <Divider className="my-3!" />

                {/* Price */}
                <Form.Item
                    name="pricePerNight"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <DollarOutlined className="text-green-500" />
                            {t('admin.roomTypes.form.pricePerNight')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.roomTypes.form.pricePerNightRequired') }]}
                >
                    <InputNumber
                        placeholder={t('admin.roomTypes.form.pricePerNightPlaceholder')}
                        size="large"
                        className="rounded-lg w-full"
                        min={0}
                        step={50000}
                        formatter={(value) => `${value}`.replace(/\B(?=(\d{3})+(?!\d))/g, ',')}
                        parser={(value) => value.replace(/,/g, '')}
                        addonAfter="VND"
                    />
                </Form.Item>
            </Form>
        </Drawer>
    )
}

export default RoomTypeFormDrawer
