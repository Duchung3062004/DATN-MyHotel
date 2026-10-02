import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
import { Form, Input, Button, Spin, Card, Descriptions, Tag, Alert } from 'antd'
import { UserOutlined, MailOutlined, PhoneOutlined, LockOutlined, SaveOutlined, EditOutlined, IdcardOutlined, CalendarOutlined } from '@ant-design/icons'
import dayjs from 'dayjs'
import { useUpdateAdminProfileMutation, useAdminChangePasswordMutation } from '../hooks'
import { toast } from 'react-toastify'

const ProfileForm = ({ user, isLoading, isError }) => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const [passwordForm] = Form.useForm()
    const [isEditing, setIsEditing] = useState(false)

    const updateProfileMutation = useUpdateAdminProfileMutation()
    const changePasswordMutation = useAdminChangePasswordMutation()

    useEffect(() => {
        if (user) {
            form.setFieldsValue({
                fullName: user.fullName,
                email: user.email,
                phone: user.phone
            })
        }
    }, [user, form])

    const handleSubmit = async (values) => {
        try {
            await updateProfileMutation.mutateAsync({
                fullName: values.fullName?.trim(),
                email: values.email?.trim(),
                phone: values.phone?.trim()
            })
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
            toast.error(error?.response?.data?.message || t('profile.passwordChangeError'))
        }
    }

    const handleCancel = () => {
        form.setFieldsValue({
            fullName: user?.fullName,
            email: user?.email,
            phone: user?.phone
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

    if (isError) {
        return (
            <Alert type="error" message={t('admin.profile.loadError')} showIcon className="rounded-xl" />
        )
    }

    const formatDt = (v) => (v ? dayjs(v).format('DD/MM/YYYY HH:mm') : '—')

    return (
        <div className="space-y-6 flex flex-col lg:flex-row gap-6">
            <div className="flex-1 min-w-0 space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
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
                                    className="h-11! rounded-xl!"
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
                                    className="h-11! rounded-xl!"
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
                                    className="h-11! rounded-xl!"
                                />
                            </Form.Item>
                        </div>

                        {isEditing && (
                            <div className="flex justify-end gap-3 mt-4">
                                <Button onClick={handleCancel} className="h-10! rounded-xl!">
                                    {t('common.cancel')}
                                </Button>
                                <Button
                                    type="primary"
                                    htmlType="submit"
                                    icon={<SaveOutlined />}
                                    loading={updateProfileMutation.isPending}
                                    className="h-10! rounded-xl! bg-linear-to-r! from-blue-600! to-indigo-600! border-0!"
                                >
                                    {t('common.save')}
                                </Button>
                            </div>
                        )}
                    </Form>
                </div>

                <Card
                    title={
                        <span className="text-gray-900 dark:text-white font-semibold">
                            {t('admin.profile.roleSection')}
                        </span>
                    }
                    className="rounded-2xl! shadow-sm! border! border-gray-100! dark:border-gray-700! dark:bg-gray-800!"
                >
                    <Descriptions column={1} size="small" className="dark:[&_.ant-descriptions-item-label]:text-gray-400!">
                        <Descriptions.Item label={t('admin.users.table.role')}>
                            <span className="text-gray-900 dark:text-white font-medium">
                                {user?.role?.name ?? '—'}
                            </span>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.users.detail.roleDescription')}>
                            <span className="text-gray-600 dark:text-gray-300">
                                {user?.role?.description ?? '—'}
                            </span>
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.users.detail.roleStatus')}>
                            {user?.role?.isActive ? (
                                <Tag color="success">{t('admin.users.detail.active')}</Tag>
                            ) : (
                                <Tag>{t('admin.users.detail.inactive')}</Tag>
                            )}
                        </Descriptions.Item>
                    </Descriptions>
                </Card>
            </div>

            <div className="w-full lg:w-[340px] shrink-0 space-y-6!">
                <Card
                    title={
                        <span className="text-gray-900 dark:text-white font-semibold flex items-center gap-2">
                            <IdcardOutlined />
                            {t('admin.profile.accountInfo')}
                        </span>
                    }
                    className="rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 dark:bg-gray-800!"
                >
                    <Descriptions column={1} size="small" className="dark:[&_.ant-descriptions-item-label]:text-gray-400!">
                        <Descriptions.Item
                            label={
                                <span className="inline-flex items-center gap-1">
                                    <CalendarOutlined />
                                    {t('admin.users.table.createdAt')}
                                </span>
                            }
                        >
                            {formatDt(user?.createdAt)}
                        </Descriptions.Item>
                        <Descriptions.Item label={t('admin.users.table.updatedAt')}>
                            {formatDt(user?.updatedAt)}
                        </Descriptions.Item>
                    </Descriptions>
                </Card>

                <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-sm border border-gray-100 dark:border-gray-700">
                    <div className="mb-6">
                        <h2 className="text-lg font-semibold text-gray-900 dark:text-white">
                            {t('profile.changePassword')}
                        </h2>
                        <p className="text-sm text-gray-500 dark:text-gray-400 mt-1">
                            {t('profile.changePasswordDesc')}
                        </p>
                    </div>

                    <Form form={passwordForm} layout="vertical" onFinish={handlePasswordChange}>
                        <Form.Item
                            name="currentPassword"
                            label={t('profile.currentPassword')}
                            rules={[{ required: true, message: t('forms.required') }]}
                        >
                            <Input.Password
                                prefix={<LockOutlined className="text-gray-400!" />}
                                placeholder={t('profile.currentPasswordPlaceholder')}
                                className="h-11! rounded-xl!"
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
                                prefix={<LockOutlined className="text-gray-400!" />}
                                placeholder={t('profile.newPasswordPlaceholder')}
                                className="h-11! rounded-xl!"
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
                                prefix={<LockOutlined className="text-gray-400!" />}
                                placeholder={t('profile.confirmPasswordPlaceholder')}
                                className="h-11! rounded-xl!"
                            />
                        </Form.Item>

                        <Button
                            type="primary"
                            htmlType="submit"
                            icon={<LockOutlined />}
                            loading={changePasswordMutation.isPending}
                            className="w-full h-11! rounded-xl! bg-linear-to-r! from-blue-600! to-indigo-600! border-0!"
                        >
                            {t('profile.updatePassword')}
                        </Button>
                    </Form>
                </div>
            </div>
        </div>
    )
}

export default ProfileForm
