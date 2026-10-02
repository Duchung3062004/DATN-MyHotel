import { useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Button, Form, Input, Modal, Rate } from 'antd'

const BookingReviewModal = ({
    open,
    booking,
    existingReview,
    isFetchingReview,
    isSubmitting,
    onCancel,
    onSubmit
}) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()

    useEffect(() => {
        if (!open) {
            form.resetFields()
            return
        }

        form.setFieldsValue({
            rating: existingReview?.rating ?? 5,
            comment: existingReview?.comment ?? ''
        })
    }, [open, existingReview, form])

    const handleOk = async () => {
        try {
            const values = await form.validateFields()
            onSubmit?.(values)
        } catch {
            // antd form handles errors display
        }
    }

    return (
        <Modal
            open={open}
            onCancel={onCancel}
            title={t('customer.myBookings.reviewModal.title')}
            okText={existingReview?.id ? t('customer.myBookings.reviewModal.update') : t('customer.myBookings.reviewModal.submit')}
            cancelText={t('common.cancel')}
            confirmLoading={isSubmitting}
            footer={[
                <Button key="cancel" onClick={onCancel}>
                    {t('common.cancel')}
                </Button>,
                <Button
                    key="submit"
                    type="primary"
                    onClick={handleOk}
                    loading={isSubmitting}
                    disabled={isFetchingReview}
                >
                    {existingReview?.id ? t('customer.myBookings.reviewModal.update') : t('customer.myBookings.reviewModal.submit')}
                </Button>
            ]}
            destroyOnClose
        >
            <div className="space-y-3">
                <p className="text-sm text-gray-600 dark:text-gray-300 mb-0">
                    {t('customer.myBookings.reviewModal.description')}
                </p>
                <div className="text-sm text-gray-700 dark:text-gray-200">
                    {t('booking.bookingId')}: <span className="font-medium">{booking?.id || '--'}</span>
                </div>
            </div>

            <Form
                form={form}
                layout="vertical"
                requiredMark={false}
                className="mt-4"
            >
                <Form.Item
                    name="rating"
                    label={t('customer.myBookings.reviewModal.ratingLabel')}
                    rules={[
                        { required: true, message: t('customer.myBookings.reviewModal.ratingRequired') }
                    ]}
                >
                    <Rate allowClear={false} />
                </Form.Item>

                <Form.Item
                    name="comment"
                    label={t('customer.myBookings.reviewModal.commentLabel')}
                    rules={[
                        { max: 1000, message: t('customer.myBookings.reviewModal.commentMax') }
                    ]}
                >
                    <Input.TextArea
                        rows={4}
                        maxLength={1000}
                        showCount
                        placeholder={t('customer.myBookings.reviewModal.commentPlaceholder')}
                    />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default BookingReviewModal
