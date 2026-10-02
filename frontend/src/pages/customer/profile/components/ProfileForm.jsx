import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Form, Input, Button, Spin } from 'antd'
import { UserOutlined, MailOutlined, PhoneOutlined, IdcardOutlined, HomeOutlined, LockOutlined, SaveOutlined, EditOutlined } from '@ant-design/icons'
import { useUpdateUserProfileMutation, useChangePasswordMutation } from '../hooks'
import { toast } from 'react-toastify'

const ProfileForm = ({ user, isLoading }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const [passwordForm] = Form.useForm()
    const [isEditing, setIsEditing] = useState(false)

    const updateProfileMutation = useUpdateUserProfileMutation()
    const changePasswordMutation = useChangePasswordMutation()

    useEffect(() => {
        if (user) {
            form.setFieldsValue({
                fullName: user.fullName,
                email: user.email,
                phone: user.phone,
                idNumber: user.idNumber,
                address: user.address
            })
        }
    }, [user, form])

    const handleSubmit = async (values) => {
        try {
            await updateProfileMutation.mutateAsync(values)
            toast.success(t('profile.updateSuccess'))
            setIsEditing(false)
        } catch {
            toast.error(t('profile.updateError'))
        }
    }

    const handlePasswordChange = async (values) => {
        try {
            await changePasswordMutation.mutateAsync({
                currentPassword: values.currentPassword,
                newPassword: values.newPassword
            })
            toast.success(t('profile.passwordChangeSuccess'))
            passwordForm.resetFields()
        } catch (error) {
            console.log('error', error)
            toast.error(error?.response?.data?.message || t('profile.passwordChangeError'))
        }
    }

    const handleCancel = () => {
        form.setFieldsValue({
            fullName: user?.fullName,
            email: user?.email,
            phone: user?.phone,
            idNumber: user?.idNumber,
            address: user?.address
        })
        setIsEditing(false)
    }

    if (isLoading) {
        return (
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-sm border border-gray-100 dark:border-gray-700">
                <div className="flex justify-center">
                    <Spin size="large" />
                </div>
            </div>
        )
    }

    return (
        <div className="space-y-6 flex flex-col md:flex-row gap-4">
            {/* Profile Information Form */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 w-2/3" >
                <div className="flex items-center justify-between mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {t('profile.personalInfo')}
                    </h2>
                    {!isEditing && (
                        <Button
                            type="primary"
                            ghost
                            icon={<EditOutlined />}
                            onClick={() => setIsEditing(true)}
                        >
                            {t('common.edit')}
                        </Button>
                    )}
                </div>

                <Form
                    form={form}
                    layout="vertical"
                    onFinish={handleSubmit}
                    disabled={!isEditing}
                >
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <Form.Item
                            name="fullName"
                            label={t('profile.fullName')}
                            rules={[{ required: true, message: t('forms.required') }]}
                        >
                            <Input
                                prefix={<UserOutlined className="text-gray-400" />}
                                placeholder={t('profile.fullNamePlaceholder')}
                                className="h-11 rounded-xl"
                            />
                        </Form.Item>

                        <Form.Item
                            name="email"
                            label={t('common.labels.email')}
                            rules={[
                                { required: true, message: t('forms.required') },
                                { type: 'email', message: t('forms.invalidEmail') }
                            ]}
                        >
                            <Input
                                prefix={<MailOutlined className="text-gray-400" />}
                                placeholder={t('profile.emailPlaceholder')}
                                className="h-11 rounded-xl"
                                disabled
                            />
                        </Form.Item>

                        <Form.Item
                            name="phone"
                            label={t('common.labels.phone')}
                            rules={[
                                { pattern: /^[0-9]{10,11}$/, message: t('forms.invalidPhone') }
                            ]}
                        >
                            <Input
                                prefix={<PhoneOutlined className="text-gray-400" />}
                                placeholder={t('profile.phonePlaceholder')}
                                className="h-11 rounded-xl"
                            />
                        </Form.Item>

                        {/* <Form.Item
                            name="idNumber"
                            label={t('profile.idNumber')}
                        >
                            <Input
                                prefix={<IdcardOutlined className="text-gray-400" />}
                                placeholder={t('profile.idNumberPlaceholder')}
                                className="h-11 rounded-xl"
                            />
                        </Form.Item> */}

                        {/* <Form.Item
                            name="address"
                            label={t('common.labels.address')}
                            className="md:col-span-2"
                        >
                            <Input.TextArea
                                placeholder={t('profile.addressPlaceholder')}
                                rows={3}
                                className="rounded-xl"
                            />
                        </Form.Item> */}
                    </div>

                    {isEditing && (
                        <div className="flex justify-end gap-3 mt-4">
                            <Button onClick={handleCancel} className="h-10 rounded-xl">
                                {t('common.cancel')}
                            </Button>
                            <Button
                                type="primary"
                                htmlType="submit"
                                icon={<SaveOutlined />}
                                loading={updateProfileMutation.isPending}
                                className="h-10 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-0"
                            >
                                {t('common.save')}
                            </Button>
                        </div>
                    )}
                </Form>
            </div>

            {/* Password Change Section */}
            <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700 w-1/3">
                <div className="mb-6">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                        {t('profile.changePassword')}
                    </h2>
                    <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                        {t('profile.changePasswordDesc')}
                    </p>
                </div>

                <Form
                    form={passwordForm}
                    layout="vertical"
                    onFinish={handlePasswordChange}
                >
                    <Form.Item
                        name="currentPassword"
                        label={t('profile.currentPassword')}
                        rules={[{ required: true, message: t('forms.required') }]}
                    >
                        <Input.Password
                            prefix={<LockOutlined className="text-gray-400" />}
                            placeholder={t('profile.currentPasswordPlaceholder')}
                            className="h-11 rounded-xl"
                        />
                    </Form.Item>

                    <Form.Item
                        name="newPassword"
                        label={t('profile.newPassword')}
                        rules={[
                            { required: true, message: t('forms.required') },
                            { min: 6, message: t('forms.passwordTooShort') }
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined className="text-gray-400" />}
                            placeholder={t('profile.newPasswordPlaceholder')}
                            className="h-11 rounded-xl"
                        />
                    </Form.Item>

                    <Form.Item
                        name="confirmPassword"
                        label={t('profile.confirmPassword')}
                        dependencies={['newPassword']}
                        rules={[
                            { required: true, message: t('forms.required') },
                            ({ getFieldValue }) => ({
                                validator(_, value) {
                                    if (!value || getFieldValue('newPassword') === value) {
                                        return Promise.resolve()
                                    }
                                    return Promise.reject(new Error(t('forms.passwordsNotMatch')))
                                }
                            })
                        ]}
                    >
                        <Input.Password
                            prefix={<LockOutlined className="text-gray-400" />}
                            placeholder={t('profile.confirmPasswordPlaceholder')}
                            className="h-11 rounded-xl"
                        />
                    </Form.Item>

                    <Button
                        type="primary"
                        htmlType="submit"
                        icon={<LockOutlined />}
                        loading={changePasswordMutation.isPending}
                        className="w-full h-11 rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-0"
                    >
                        {t('profile.updatePassword')}
                    </Button>
                </Form>
            </div>
        </div>
    )
}

export default ProfileForm
