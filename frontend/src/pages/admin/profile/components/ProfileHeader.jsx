import { useTranslation } from 'react-i18next'
import { Avatar } from 'antd'
import { UserOutlined, MailOutlined, PhoneOutlined, SafetyOutlined } from '@ant-design/icons'

const roleBadgeClass = (name) => {
    const key = String(name || '').toLowerCase()
    if (key === 'admin')
        return 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400'
    if (key === 'staff')
        return 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
    return 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
}

const ProfileHeader = ({ user }) => {
    const { t } = useTranslation()
    const roleName = user?.role?.name

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700">
            <div className="h-32 bg-linear-to-r from-violet-600 via-indigo-600 to-blue-600" />

            <div className="relative px-6 pb-6">
                <div className="absolute -top-16 left-6">
                    <Avatar
                        size={120}
                        src={user?.avatar}
                        icon={<UserOutlined />}
                        className="border-4 border-white dark:border-gray-800 shadow-lg bg-gray-200 dark:bg-gray-600"
                    />
                </div>

                <div className="pt-20">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <div className="flex flex-wrap items-center gap-3 mb-2">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {user?.fullName || user?.username || t('profile.unnamed')}
                                </h1>
                                {roleName && (
                                    <span
                                        className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${roleBadgeClass(roleName)}`}
                                    >
                                        <SafetyOutlined className="text-[10px]!" />
                                        {roleName}
                                    </span>
                                )}
                            </div>

                            <div className="flex flex-wrap gap-4 text-sm text-gray-500 dark:text-gray-400">
                                {user?.email && (
                                    <div className="flex items-center gap-1.5">
                                        <MailOutlined className="text-blue-500!" />
                                        <span>{user.email}</span>
                                    </div>
                                )}
                                {user?.phone && (
                                    <div className="flex items-center gap-1.5">
                                        <PhoneOutlined className="text-green-500!" />
                                        <span>{user.phone}</span>
                                    </div>
                                )}
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </div>
    )
}

export default ProfileHeader
