import React, { useEffect, useMemo, useRef, useState } from 'react'
import { Drawer, Form, Input, InputNumber, Button, Select, Switch, Upload, Divider, Typography, message, Radio, Image } from 'antd'
import { useTranslation } from 'react-i18next'
import { HomeOutlined, AppstoreOutlined, NumberOutlined, TeamOutlined, BuildOutlined, SaveOutlined, CloseOutlined, UploadOutlined } from '@ant-design/icons'
import HotelSelect from '@components/select/HotelSelect'
import { useUploadImage } from '@hooks/useMedia'
import { useGetRoomTypeOptions } from '../hooks'

const { Title, Text } = Typography

const RoomFormDrawer = ({ visible, room, onClose, onSubmit, loading }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const isEditing = !!room
    const [galleryItems, setGalleryItems] = useState([])
    const [mainImageUid, setMainImageUid] = useState(null)
    const previewObjectUrlsRef = useRef(new Map())
    const watchedHotelId = Form.useWatch('hotelId', form)
    const { mutateAsync: uploadImage, isPending: isUploadingImage } = useUploadImage()
    const { data: roomTypeOptions = [] } = useGetRoomTypeOptions(watchedHotelId)

    useEffect(() => {
        if (!visible) return

        if (room) {
            const existingImages = (room.images || [])
                .slice()
                .sort((a, b) => (a.displayOrder || 0) - (b.displayOrder || 0))
                .map((img, index) => ({
                    uid: `existing-${img.id || index}`,
                    id: img.id,
                    name: `image-${index + 1}.jpg`,
                    status: 'done',
                    url: img.imageURL,
                    previewURL: img.imageURL,
                    displayOrder: Number.isFinite(img.displayOrder) ? img.displayOrder : index,
                    isMain: !!img.isMain,
                    isExisting: true
                }))

            const existingMain = existingImages.find((img) => img.isMain)?.uid || existingImages[0]?.uid || null
            setGalleryItems(existingImages)
            setMainImageUid(existingMain)

            form.setFieldsValue({
                hotelId: room.hotel?.id || room.hotelId,
                typeId: room.type?.id || room.typeId,
                number: room.number,
                floor: room.floor,
                capacity: room.capacity,
                bedSingle: room.bedSingle,
                bedDouble: room.bedDouble,
                hasBalcony: room.hasBalcony ?? false,
                status: room.status || 'AVAILABLE'
            })
        } else {
            previewObjectUrlsRef.current.forEach((objectUrl) => URL.revokeObjectURL(objectUrl))
            previewObjectUrlsRef.current.clear()
            setGalleryItems([])
            setMainImageUid(null)
            form.resetFields()
            form.setFieldsValue({
                status: 'AVAILABLE',
                hasBalcony: false,
                bedSingle: 1,
                bedDouble: 0,
                capacity: 2
            })
        }
    }, [visible, room, form])

    useEffect(() => {
        const objectUrls = previewObjectUrlsRef.current
        return () => {
            objectUrls.forEach((objectUrl) => URL.revokeObjectURL(objectUrl))
            objectUrls.clear()
        }
    }, [])

    const roomTypeSelectOptions = useMemo(
        () => roomTypeOptions.map((item) => ({ value: item.id, label: item.name })),
        [roomTypeOptions]
    )

    const duplicateDisplayOrders = useMemo(() => {
        const counts = new Map()
        galleryItems.forEach((item) => {
            const order = Number(item.displayOrder || 0)
            counts.set(order, (counts.get(order) || 0) + 1)
        })
        return [...counts.entries()]
            .filter(([, count]) => count > 1)
            .map(([order]) => order)
    }, [galleryItems])

    const beforeUpload = (file) => {
        if (!file.type?.startsWith('image/')) {
            message.error(t('admin.rooms.form.imageOnly', 'Only image files are allowed'))
            return Upload.LIST_IGNORE
        }
        return false
    }

    const handleGalleryChange = ({ fileList }) => {
        const prevMap = new Map(galleryItems.map((item) => [item.uid, item]))
        const nextUidSet = new Set(fileList.map((file) => file.uid))

        for (const [uid, objectUrl] of previewObjectUrlsRef.current.entries()) {
            if (!nextUidSet.has(uid)) {
                URL.revokeObjectURL(objectUrl)
                previewObjectUrlsRef.current.delete(uid)
            }
        }

        const next = fileList.map((file, index) => {
            const prev = prevMap.get(file.uid)
            let previewURL = file.url || file.thumbUrl || prev?.previewURL || prev?.url || ''

            if (!previewURL && file.originFileObj) {
                if (!previewObjectUrlsRef.current.has(file.uid)) {
                    previewObjectUrlsRef.current.set(file.uid, URL.createObjectURL(file.originFileObj))
                }
                previewURL = previewObjectUrlsRef.current.get(file.uid)
            }

            return {
                uid: file.uid,
                id: prev?.id,
                name: file.name,
                status: file.status,
                url: file.url || file.thumbUrl || prev?.url || '',
                previewURL,
                originFileObj: file.originFileObj,
                displayOrder: prev?.displayOrder ?? index,
                isMain: prev?.isMain ?? false,
                isExisting: prev?.isExisting ?? false
            }
        })

        const hasCurrentMain = next.some((item) => item.uid === mainImageUid)
        const nextMainUid = hasCurrentMain ? mainImageUid : (next[0]?.uid || null)
        setMainImageUid(nextMainUid)
        setGalleryItems(next)
    }

    const handleDisplayOrderChange = (uid, value) => {
        setGalleryItems((prev) =>
            prev.map((item) =>
                item.uid === uid
                    ? { ...item, displayOrder: Number.isFinite(value) ? Number(value) : 0 }
                    : item
            )
        )
    }

    const handleFinish = async (values) => {
        try {
            if (duplicateDisplayOrders.length > 0) {
                message.warning(
                    t(
                        'admin.rooms.form.duplicateOrderWarning',
                        `Display order is duplicated: ${duplicateDisplayOrders.join(', ')}`
                    )
                )
                return
            }

            const files = [...galleryItems].sort(
                (a, b) => (a.displayOrder || 0) - (b.displayOrder || 0)
            )
            const uploadedImages = []

            for (const file of files) {
                if (file.originFileObj) {
                    const uploaded = await uploadImage(file.originFileObj)
                    uploadedImages.push(uploaded?.url)
                } else if (file.url) {
                    uploadedImages.push(file.url)
                }
            }

            const payload = {
                hotelId: values.hotelId,
                typeId: values.typeId,
                number: values.number,
                floor: Number(values.floor || 0),
                capacity: Number(values.capacity || 0),
                bedSingle: Number(values.bedSingle || 0),
                bedDouble: Number(values.bedDouble || 0),
                hasBalcony: !!values.hasBalcony,
                status: values.status,
                images: uploadedImages.map((imageURL, index) => ({
                    imageURL,
                    isMain: files[index]?.uid === (mainImageUid || files[0]?.uid),
                    displayOrder: Number(files[index]?.displayOrder || index)
                }))
            }

            if (isEditing) {
                const finalImages = files.map((file, index) => ({
                    id: file.id,
                    imageURL: uploadedImages[index],
                    isMain: file.uid === (mainImageUid || files[0]?.uid),
                    displayOrder: Number(file.displayOrder || index)
                }))

                const originalImageIds = new Set((room?.images || []).map((img) => img.id).filter(Boolean))
                const retainedImageIds = new Set(finalImages.map((img) => img.id).filter(Boolean))
                const deleteImageIds = [...originalImageIds].filter((id) => !retainedImageIds.has(id))

                onSubmit({
                    id: room.id,
                    ...payload,
                    roomImageChanges: {
                        deleteImageIds,
                        upsertImages: finalImages
                    }
                })
            } else {
                onSubmit(payload)
            }
        } catch (error) {
            message.error(error?.message || t('admin.rooms.form.uploadError', 'Image upload failed'))
        }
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
                                ? t('admin.rooms.form.editTitle', 'Edit Room')
                                : t('admin.rooms.form.createTitle', 'Create Room')}
                        </Title>
                        <Text className="text-xs text-gray-500 dark:text-gray-400">
                            {t('admin.rooms.description')}
                        </Text>
                    </div>
                </div>
            }
            placement="right"
            width={560}
            open={visible}
            onClose={onClose}
            destroyOnHide
            footer={
                <div className="flex justify-end gap-3 p-2">
                    <Button icon={<CloseOutlined />} onClick={onClose}>
                        {t('admin.rooms.form.cancel', 'Cancel')}
                    </Button>
                    <Button
                        type="primary"
                        icon={<SaveOutlined />}
                        loading={loading || isUploadingImage}
                        onClick={() => form.submit()}
                    >
                        {loading || isUploadingImage
                            ? t('admin.rooms.form.saving', 'Saving...')
                            : t('admin.rooms.form.submit', 'Save')}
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
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Form.Item
                        name="hotelId"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <HomeOutlined className="text-blue-500" />
                                {t('admin.rooms.form.hotel', 'Hotel')}
                            </span>
                        }
                        rules={[{ required: true, message: t('admin.rooms.form.hotelRequired', 'Please select a hotel') }]}
                    >
                        <HotelSelect operational placeholder={t('admin.rooms.form.hotelPlaceholder', 'Select hotel')} />
                    </Form.Item>

                    <Form.Item
                        name="typeId"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <AppstoreOutlined className="text-indigo-500" />
                                {t('admin.rooms.form.roomType', 'Room type')}
                            </span>
                        }
                        rules={[{ required: true, message: t('admin.rooms.form.roomTypeRequired', 'Please select room type') }]}
                    >
                        <Select
                            placeholder={t('admin.rooms.form.roomTypePlaceholder', 'Select room type')}
                            options={roomTypeSelectOptions}
                            disabled={!watchedHotelId}
                            showSearch
                            optionFilterProp="label"
                        />
                    </Form.Item>
                </div>

                <Divider className="my-3!" />

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Form.Item
                        name="number"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <NumberOutlined className="text-cyan-500" />
                                {t('admin.rooms.table.roomNumber')}
                            </span>
                        }
                        rules={[{ required: true, message: t('admin.rooms.form.numberRequired', 'Please enter room number') }]}
                    >
                        <Input placeholder={t('admin.rooms.form.numberPlaceholder', 'Enter room number')} />
                    </Form.Item>

                    <Form.Item
                        name="status"
                        label={t('admin.rooms.table.status')}
                        rules={[{ required: true, message: t('admin.rooms.form.statusRequired', 'Please select status') }]}
                    >
                        <Select
                            options={[
                                { value: 'AVAILABLE', label: t('admin.rooms.status.available') },
                                { value: 'OCCUPIED', label: t('admin.rooms.status.occupied') },
                                { value: 'DIRTY', label: t('admin.rooms.status.dirty', 'Dirty') },
                                { value: 'BOOKED', label: t('admin.rooms.status.booked', 'Booked') },
                                { value: 'OTHER', label: t('admin.rooms.status.other', 'Other') }
                            ]}
                        />
                    </Form.Item>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Form.Item name="floor" label={t('admin.rooms.table.floor')} rules={[{ required: true }]}>
                        <InputNumber className="w-full" min={0} />
                    </Form.Item>
                    <Form.Item name="capacity" label={t('admin.rooms.table.capacity')} rules={[{ required: true }]}>
                        <InputNumber className="w-full" min={1} />
                    </Form.Item>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                    <Form.Item
                        name="bedSingle"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <TeamOutlined className="text-blue-500" />
                                {t('admin.rooms.detail.singleBed')}
                            </span>
                        }
                    >
                        <InputNumber className="w-full" min={0} />
                    </Form.Item>
                    <Form.Item
                        name="bedDouble"
                        label={
                            <span className="flex items-center gap-1.5 font-medium">
                                <TeamOutlined className="text-purple-500" />
                                {t('admin.rooms.detail.doubleBed')}
                            </span>
                        }
                    >
                        <InputNumber className="w-full" min={0} />
                    </Form.Item>
                </div>

                <Form.Item
                    name="hasBalcony"
                    valuePropName="checked"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <BuildOutlined className="text-orange-500" />
                            {t('admin.rooms.table.balcony')}
                        </span>
                    }
                >
                    <Switch
                        checkedChildren={t('admin.rooms.detail.yes')}
                        unCheckedChildren={t('admin.rooms.detail.no')}
                    />
                </Form.Item>

                <Divider className="my-3!" />

                <Form.Item
                    label={t('admin.rooms.detail.gallery', 'Room Gallery')}
                >
                    <Upload
                        listType="picture-card"
                        beforeUpload={beforeUpload}
                        maxCount={8}
                        multiple
                        fileList={galleryItems.map((item) => ({
                            uid: item.uid,
                            name: item.name,
                            status: item.status,
                            url: item.url || item.previewURL,
                            thumbUrl: item.previewURL,
                            originFileObj: item.originFileObj
                        }))}
                        onChange={handleGalleryChange}
                    >
                        <div className="flex flex-col items-center">
                            <UploadOutlined />
                            <span className="mt-1">{t('admin.rooms.form.uploadImages', 'Upload')}</span>
                        </div>
                    </Upload>
                </Form.Item>

                {galleryItems.length > 0 && (
                    <div className="space-y-3">
                        {duplicateDisplayOrders.length > 0 && (
                            <div className="text-sm text-amber-600 dark:text-amber-400">
                                {t(
                                    'admin.rooms.form.duplicateOrderWarning',
                                    `Display order is duplicated: ${duplicateDisplayOrders.join(', ')}`
                                )}
                            </div>
                        )}
                        {galleryItems.map((item) => (
                            <div key={item.uid} className="grid grid-cols-1 sm:grid-cols-[80px_1fr_120px_120px] gap-3 items-center p-3 border border-gray-200 dark:border-gray-700 rounded-lg">
                                <Image
                                    src={item.previewURL || item.url}
                                    alt={item.name}
                                    width={80}
                                    height={56}
                                    className="rounded object-cover"
                                    preview={false}
                                />
                                <div className="truncate text-sm text-gray-700 dark:text-gray-300">{item.name}</div>
                                <InputNumber
                                    min={0}
                                    value={item.displayOrder}
                                    onChange={(value) => handleDisplayOrderChange(item.uid, value)}
                                    addonBefore={t('admin.rooms.form.displayOrder', 'Order')}
                                />
                                <Radio
                                    checked={mainImageUid === item.uid}
                                    onChange={() => setMainImageUid(item.uid)}
                                >
                                    {t('admin.rooms.form.isMain', 'Main')}
                                </Radio>
                            </div>
                        ))}
                    </div>
                )}
            </Form>
        </Drawer>
    )
}

export default RoomFormDrawer
