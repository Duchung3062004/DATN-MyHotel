import React, { useEffect, useRef, useState } from 'react'
import { Drawer, Form, Input, Button, Switch, Space, Divider, Image, Typography, Upload, message } from 'antd'
import { useTranslation } from 'react-i18next'
import { HomeOutlined, EnvironmentOutlined, PhoneOutlined, MailOutlined, CarOutlined, PictureOutlined, SaveOutlined, CloseOutlined, UploadOutlined } from '@ant-design/icons'
import { useUploadImage } from '@hooks/useMedia'

const { Title, Text } = Typography
const { TextArea } = Input

const HotelFormDrawer = ({ visible, hotel, onClose, onSubmit, loading }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const [bannerPreview, setBannerPreview] = useState('')
    const [bannerFileList, setBannerFileList] = useState([])
    const [pendingBannerFile, setPendingBannerFile] = useState(null)
    const previewObjectUrlRef = useRef(null)
    const { mutateAsync: uploadImage, isPending: isUploadingImage } = useUploadImage()

    const isEditing = !!hotel

    useEffect(() => {
        if (visible) {
            if (hotel) {
                form.setFieldsValue({
                    name: hotel.name,
                    address: hotel.address,
                    phone: hotel.phone,
                    email: hotel.email,
                    bannerURL: hotel.bannerURL || '',
                    hasParking: hotel.hasParking ?? false
                })
                setBannerPreview(hotel.bannerURL || '')
                setBannerFileList(
                    hotel.bannerURL
                        ? [{
                            uid: '-1',
                            name: 'banner.jpg',
                            status: 'done',
                            url: hotel.bannerURL
                        }]
                        : []
                )
                setPendingBannerFile(null)
            } else {
                form.resetFields()
                form.setFieldsValue({ hasParking: false })
                setBannerPreview('')
                setBannerFileList([])
                setPendingBannerFile(null)
            }
        }
    }, [visible, hotel, form])

    useEffect(() => {
        return () => {
            if (previewObjectUrlRef.current) {
                URL.revokeObjectURL(previewObjectUrlRef.current)
            }
        }
    }, [])

    const handleFinish = async (values) => {
        const submitValues = { ...values }

        if (pendingBannerFile) {
            try {
                const uploaded = await uploadImage(pendingBannerFile)
                submitValues.bannerURL = uploaded?.url || ''
            } catch (error) {
                message.error(error?.message || 'Upload failed')
                return
            }
        }

        if (isEditing) {
            onSubmit({ id: hotel.id, ...submitValues })
        } else {
            onSubmit(submitValues)
        }
    }

    const handleBannerChange = ({ fileList }) => {
        const latestFile = fileList[fileList.length - 1]
        setBannerFileList(latestFile ? [latestFile] : [])

        if (!latestFile) return

        if (latestFile.originFileObj) {
            if (previewObjectUrlRef.current) {
                URL.revokeObjectURL(previewObjectUrlRef.current)
            }

            const objectUrl = URL.createObjectURL(latestFile.originFileObj)
            previewObjectUrlRef.current = objectUrl
            setBannerPreview(objectUrl)
            setPendingBannerFile(latestFile.originFileObj)
            return
        }

        if (latestFile.url) {
            setBannerPreview(latestFile.url)
            setPendingBannerFile(null)
        }
    }

    const handleBannerRemove = () => {
        if (previewObjectUrlRef.current) {
            URL.revokeObjectURL(previewObjectUrlRef.current)
            previewObjectUrlRef.current = null
        }

        form.setFieldValue('bannerURL', '')
        setBannerPreview('')
        setBannerFileList([])
        setPendingBannerFile(null)
        return true
    }

    const validateBeforeUpload = (file) => {
        if (!file.type?.startsWith('image/')) {
            message.error('Only image files are allowed')
            return Upload.LIST_IGNORE
        }

        return false
    }

    return (
        <Drawer
            title={
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-blue-100 dark:bg-blue-900/30 rounded-xl flex items-center justify-center">
                        <HomeOutlined className="text-xl text-blue-600" />
                    </div>
                    <div>
                        <Title level={5} className="mb-0!">
                            {isEditing
                                ? t('admin.hotels.form.editTitle')
                                : t('admin.hotels.form.createTitle')
                            }
                        </Title>
                        <Text className="text-xs text-gray-500 dark:text-gray-400">
                            {t('admin.hotels.description')}
                        </Text>
                    </div>
                </div>
            }
            placement="right"
            width={560}
            open={visible}
            onClose={onClose}
            destroyOnHidden
            footer={
                <div className="flex justify-end gap-3 p-2">
                    <Button
                        icon={<CloseOutlined />}
                        onClick={onClose}
                    >
                        {t('admin.hotels.form.cancel')}
                    </Button>
                    <Button
                        type="primary"
                        icon={<SaveOutlined />}
                        loading={loading || isUploadingImage}
                        onClick={() => form.submit()}
                        className="min-w-[120px]"
                        disabled={isUploadingImage}
                    >
                        {loading || isUploadingImage
                            ? (isEditing ? t('admin.hotels.form.updating') : t('admin.hotels.form.creating'))
                            : t('admin.hotels.form.submit')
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
                className="space-y-1"
            >
                {/* Hotel Name */}
                <Form.Item
                    name="name"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <HomeOutlined className="text-blue-500" />
                            {t('admin.hotels.form.name')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.hotels.form.nameRequired') }]}
                >
                    <Input
                        placeholder={t('admin.hotels.form.namePlaceholder')}
                        size="large"
                        className="rounded-lg"
                    />
                </Form.Item>

                {/* Address */}
                <Form.Item
                    name="address"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <EnvironmentOutlined className="text-red-500" />
                            {t('admin.hotels.form.address')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.hotels.form.addressRequired') }]}
                >
                    <TextArea
                        placeholder={t('admin.hotels.form.addressPlaceholder')}
                        rows={2}
                        className="rounded-lg"
                    />
                </Form.Item>

                <Divider className="my-3!" />

                {/* Phone & Email */}
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Form.Item
                        name="phone"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <PhoneOutlined className="text-green-500" />
                                {t('admin.hotels.form.phone')}
                            </span>
                        }
                        rules={[{ required: true, message: t('admin.hotels.form.phoneRequired') }]}
                    >
                        <Input
                            placeholder={t('admin.hotels.form.phonePlaceholder')}
                            size="large"
                            className="rounded-lg"
                        />
                    </Form.Item>

                    <Form.Item
                        name="email"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <MailOutlined className="text-purple-500" />
                                {t('admin.hotels.form.email')}
                            </span>
                        }
                        rules={[
                            { required: true, message: t('admin.hotels.form.emailRequired') },
                            { type: 'email', message: t('admin.hotels.form.emailInvalid') }
                        ]}
                    >
                        <Input
                            placeholder={t('admin.hotels.form.emailPlaceholder')}
                            size="large"
                            className="rounded-lg"
                        />
                    </Form.Item>
                </div>

                <Divider className="my-3!" />

                <Form.Item name="bannerURL" hidden>
                    <Input />
                </Form.Item>

                {/* Banner Upload */}
                <Form.Item
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <PictureOutlined className="text-orange-500" />
                            {t('admin.hotels.form.bannerURL')}
                        </span>
                    }
                >
                    <Upload
                        accept="image/*"
                        listType="picture"
                        maxCount={1}
                        beforeUpload={validateBeforeUpload}
                        fileList={bannerFileList}
                        onRemove={handleBannerRemove}
                        onChange={handleBannerChange}
                        disabled={isUploadingImage}
                    >
                        <Button icon={<UploadOutlined />} loading={isUploadingImage}>
                            Upload banner
                        </Button>
                    </Upload>
                </Form.Item>

                {/* Banner Preview */}
                {bannerPreview && (
                    <div className="mb-4">
                        <Text className="text-xs text-gray-500 dark:text-gray-400 mb-2 block">
                            {t('admin.hotels.form.preview')}
                        </Text>
                        <div className="rounded-xl flex items-center justify-center overflow-hidden border border-gray-200 dark:border-gray-700">
                            <Image
                                src={bannerPreview}
                                alt="Banner preview"
                                style={{ width: '100%', maxHeight: 200, objectFit: 'cover' }}
                                fallback="data:image/png;base64,iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mN8/+F9PQAI8wNPvd7POQAAAABJRU5ErkJggg=="
                            />
                        </div>
                    </div>
                )}

                <Divider className="my-3!" />

                {/* Parking */}
                <Form.Item
                    name="hasParking"
                    valuePropName="checked"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <CarOutlined className="text-cyan-500" />
                            {t('admin.hotels.form.hasParking')}
                        </span>
                    }
                >
                    <Switch
                        checkedChildren={t('admin.hotels.parking.yes')}
                        unCheckedChildren={t('admin.hotels.parking.no')}
                    />
                </Form.Item>
            </Form>
        </Drawer>
    )
}

export default HotelFormDrawer
