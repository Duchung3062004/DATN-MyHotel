import React, { useEffect } from 'react'
import { Drawer, Form, Input, Button, Rate, Divider, Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import { MessageOutlined, StarOutlined, SaveOutlined, CloseOutlined } from '@ant-design/icons'

const { Title, Text } = Typography
const { TextArea } = Input

const ReviewFormDrawer = ({ visible, review, onClose, onSubmit, loading }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()

    const isEditing = !!review

    useEffect(() => {
        if (visible) {
            if (review) {
                form.setFieldsValue({
                    rating: review.rating,
                    comment: review.comment
                })
            } else {
                form.resetFields()
            }
        }
    }, [visible, review, form])

    const handleFinish = (values) => {
        if (isEditing) {
            onSubmit({ id: review.id, ...values })
        } else {
            onSubmit(values)
        }
    }

    return (
        <Drawer
            title={
                <div className="flex items-center gap-3">
                    <div className="w-10 h-10 bg-amber-100 dark:bg-amber-900/30 rounded-xl flex items-center justify-center">
                        <MessageOutlined className="text-xl text-amber-600" />
                    </div>
                    <div>
                        <Title level={5} className="mb-0!">
                            {isEditing
                                ? t('admin.reviews.form.editTitle')
                                : t('admin.reviews.form.createTitle')
                            }
                        </Title>
                        <Text className="text-xs text-gray-500 dark:text-gray-400">
                            {t('admin.reviews.description')}
                        </Text>
                    </div>
                </div>
            }
            placement="right"
            width={480}
            open={visible}
            onClose={onClose}
            destroyOnClose
            footer={
                <div className="flex justify-end gap-3 p-2">
                    <Button icon={<CloseOutlined />} onClick={onClose}>
                        {t('admin.reviews.form.cancel')}
                    </Button>
                    <Button
                        type="primary"
                        icon={<SaveOutlined />}
                        loading={loading}
                        onClick={() => form.submit()}
                        className="min-w-[120px]"
                    >
                        {loading
                            ? (isEditing ? t('admin.reviews.form.updating') : t('admin.reviews.form.creating'))
                            : t('admin.reviews.form.submit')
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
                {/* Context info when editing */}
                {isEditing && review.user && (
                    <div className="bg-gray-50 dark:bg-gray-800 rounded-xl p-4 mb-4">
                        <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                            {t('admin.reviews.detail.reviewerName')}
                        </div>
                        <div className="font-semibold text-gray-900 dark:text-white">
                            {review.user.fullName} ({review.user.email})
                        </div>
                        {review.booking?.room && (
                            <div className="mt-2">
                                <div className="text-sm text-gray-500 dark:text-gray-400 mb-1">
                                    {t('admin.reviews.detail.roomInfo')}
                                </div>
                                <div className="font-semibold text-gray-900 dark:text-white">
                                    {review.booking.room.hotel?.name} — #{review.booking.room.number} ({review.booking.room.type?.name})
                                </div>
                            </div>
                        )}
                    </div>
                )}

                {/* Rating */}
                <Form.Item
                    name="rating"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <StarOutlined className="text-amber-500" />
                            {t('admin.reviews.form.rating')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.reviews.form.ratingRequired') }]}
                >
                    <Rate className="text-3xl" />
                </Form.Item>

                <Divider className="my-3!" />

                {/* Comment */}
                <Form.Item
                    name="comment"
                    label={
                        <span className="flex items-center gap-1.5 font-medium">
                            <MessageOutlined className="text-blue-500" />
                            {t('admin.reviews.form.comment')}
                        </span>
                    }
                    rules={[{ required: true, message: t('admin.reviews.form.commentRequired') }]}
                >
                    <TextArea
                        placeholder={t('admin.reviews.form.commentPlaceholder')}
                        rows={5}
                        className="rounded-lg"
                        showCount
                        maxLength={500}
                    />
                </Form.Item>
            </Form>
        </Drawer>
    )
}

export default ReviewFormDrawer
