import { Modal, Form, Input, Button, Space } from 'antd'
import { Formik } from 'formik'
import * as Yup from 'yup'
import { useMutation } from '@tanstack/react-query'
import { useTranslation } from 'react-i18next'

const { TextArea } = Input

const CreateLeadModal = ({ open, onClose, unitId, unitInfo }) => {
    const { t } = useTranslation()

    // Mutations
    const createLeadMutation = useMutation({
        // mutationFn: createLead,
        // onSuccess: () => {
        //     onClose()
        //     message.success(t('public.lead.success'))
        // },
        // onError: (error) => {
        //     message.error(error.message)
        // }
    })

    // Form validation schema
    const leadFormSchema = Yup.object({
        fullName: Yup.string().required(t('public.lead.validation.fullNameRequired')),
        phone: Yup.string()
            .required(t('public.lead.validation.phoneRequired'))
            .matches(/^[0-9+\-\s()]+$/, t('public.lead.validation.phoneInvalid')),
        email: Yup.string().email(t('public.lead.validation.emailInvalid')),
        message: Yup.string().max(500, t('public.lead.validation.messageMaxLength'))
    })

    return (
        <Modal
            title={
                <div>
                    <div className="text-lg font-semibold">{t('public.lead.title')}</div>
                    {unitInfo && (
                        <div className="text-sm text-gray-600 mt-1">
                            {unitInfo.unitNumber} - {unitInfo.buildingName}
                        </div>
                    )}
                </div>
            }
            open={open}
            onCancel={onClose}
            footer={null}
            width={500}
        >
            <Formik
                initialValues={{
                    fullName: '',
                    phone: '',
                    email: '',
                    message: ''
                }}
                validationSchema={leadFormSchema}
                onSubmit={(values, { setSubmitting, resetForm }) => {
                    createLeadMutation.mutate({
                        ...values,
                        unitId: unitId
                    })
                    setSubmitting(false)
                    resetForm()
                }}
            >
                {({ values, errors, touched, handleChange, handleBlur, handleSubmit }) => (
                    <Form layout="vertical" onFinish={handleSubmit}>
                        <Form.Item
                            label={t('public.lead.fullName')}
                            validateStatus={errors.fullName && touched.fullName ? 'error' : ''}
                            help={errors.fullName && touched.fullName ? errors.fullName : ''}
                        >
                            <Input
                                name="fullName"
                                value={values.fullName}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                placeholder={t('public.lead.fullNamePlaceholder')}
                            />
                        </Form.Item>

                        <Form.Item
                            label={t('public.lead.phone')}
                            validateStatus={errors.phone && touched.phone ? 'error' : ''}
                            help={errors.phone && touched.phone ? errors.phone : ''}
                        >
                            <Input
                                name="phone"
                                value={values.phone}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                placeholder={t('public.lead.phonePlaceholder')}
                            />
                        </Form.Item>

                        <Form.Item
                            label={t('public.lead.email')}
                            validateStatus={errors.email && touched.email ? 'error' : ''}
                            help={errors.email && touched.email ? errors.email : ''}
                        >
                            <Input
                                name="email"
                                type="email"
                                value={values.email}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                placeholder={t('public.lead.emailPlaceholder')}
                            />
                        </Form.Item>

                        <Form.Item
                            label={t('public.lead.message')}
                            validateStatus={errors.message && touched.message ? 'error' : ''}
                            help={errors.message && touched.message ? errors.message : ''}
                        >
                            <TextArea
                                name="message"
                                value={values.message}
                                onChange={handleChange}
                                onBlur={handleBlur}
                                placeholder={t('public.lead.messagePlaceholder')}
                                rows={4}
                                showCount
                                maxLength={500}
                            />
                        </Form.Item>

                        <Form.Item>
                            <Space>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    loading={createLeadMutation.isPending}
                                >
                                    {t('public.lead.submit')}
                                </Button>
                                <Button onClick={onClose}>
                                    {t('public.lead.cancel')}
                                </Button>
                            </Space>
                        </Form.Item>
                    </Form>
                )}
            </Formik>
        </Modal>
    )
}

export default CreateLeadModal
