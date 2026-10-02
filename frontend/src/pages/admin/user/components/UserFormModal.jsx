import React, { useEffect } from 'react'
import { Modal, Form, Input, Select } from 'antd'
import { useTranslation } from 'react-i18next'

const UserFormModal = ({ visible, user, roleOptions, loading, onClose, onSubmit }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const isEditing = Boolean(user)

    useEffect(() => {
        if (!visible) return

        if (isEditing) {
            form.setFieldsValue({
                fullName: user?.fullName ?? '',
                email: user?.email ?? '',
                phone: user?.phone ?? '',
                role_id: user?.role_id ?? user?.role?.id ?? undefined,
                password: undefined
            })
            return
        }

        form.resetFields()
    }, [visible, isEditing, user, form])

    const handleSubmit = async () => {
        try {
            const values = await form.validateFields()
            const payload = {
                fullName: values.fullName?.trim(),
                email: values.email?.trim(),
                phone: values.phone?.trim(),
                role_id: values.role_id
            }

            if (!isEditing || values.password) {
                payload.password = values.password
            }

            onSubmit(payload)
        } catch {
            // Antd form already shows validation message.
        }
    }

    return (
        <Modal
            title={isEditing ? t('admin.users.form.editTitle') : t('admin.users.form.createTitle')}
            open={visible}
            onCancel={onClose}
            onOk={handleSubmit}
            confirmLoading={loading}
            okText={t('admin.users.form.submit')}
            cancelText={t('admin.users.form.cancel')}
            destroyOnClose
        >
            <Form
                form={form}
                layout="vertical"
                requiredMark="optional"
                className="pt-2"
            >
                <Form.Item
                    name="fullName"
                    label={t('admin.users.form.fullName')}
                    rules={[
                        { required: true, message: t('admin.users.form.fullNameRequired') }
                    ]}
                >
                    <Input placeholder={t('admin.users.form.fullNamePlaceholder')} />
                </Form.Item>

                <Form.Item
                    name="email"
                    label={t('admin.users.form.email')}
                    rules={[
                        { required: true, message: t('admin.users.form.emailRequired') },
                        { type: 'email', message: t('admin.users.form.emailInvalid') }
                    ]}
                >
                    <Input placeholder={t('admin.users.form.emailPlaceholder')} />
                </Form.Item>

                <Form.Item
                    name="phone"
                    label={t('admin.users.form.phone')}
                    rules={[
                        { required: true, message: t('admin.users.form.phoneRequired') }
                    ]}
                >
                    <Input placeholder={t('admin.users.form.phonePlaceholder')} />
                </Form.Item>

                <Form.Item
                    name="role_id"
                    label={t('admin.users.form.role')}
                    rules={[
                        { required: true, message: t('admin.users.form.roleRequired') }
                    ]}
                >
                    <Select
                        placeholder={t('admin.users.form.rolePlaceholder')}
                        options={roleOptions ?? []}
                    />
                </Form.Item>

                <Form.Item
                    name="password"
                    label={t('admin.users.form.password')}
                    rules={[
                        {
                            required: !isEditing,
                            message: t('admin.users.form.passwordRequired')
                        },
                        {
                            min: 6,
                            message: t('admin.users.form.passwordMin')
                        }
                    ]}
                >
                    <Input.Password
                        placeholder={
                            isEditing
                                ? t('admin.users.form.passwordPlaceholderEdit')
                                : t('admin.users.form.passwordPlaceholder')
                        }
                    />
                </Form.Item>
            </Form>
        </Modal>
    )
}

export default UserFormModal
