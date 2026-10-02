import { useTranslation } from 'react-i18next'
import { Avatar } from 'antd'
import { UserOutlined, MailOutlined, PhoneOutlined, IdcardOutlined } from '@ant-design/icons'
import { useSelector } from 'react-redux'
import { selectRole } from '../../../../store/slices/authSlice'

const ProfileHeader = ({ user }) => {
    const { t } = useTranslation()
    const currentRole = useSelector(selectRole)
    console.log('currentRole', currentRole)

    const getRoleBadge = () => {
        const roleColors = {
            ADMIN: 'bg-purple-100 text-purple-700 dark:bg-purple-900/30 dark:text-purple-400',
            CUSTOMER: 'bg-blue-100 text-blue-700 dark:bg-blue-900/30 dark:text-blue-400',
            STAFF: 'bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-400'
        }

        const roleName = currentRole?.toUpperCase()

        return (
            <span className={`px-3 py-1 rounded-full text-xs font-medium ${roleColors[roleName] || 'bg-gray-100 text-gray-700'}`}>
                {roleName}
            </span>
        )
    }

    console.log('user', user)

    return (
        <div className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-sm border border-gray-100 dark:border-gray-700">
            {/* Banner Background */}
            <div className="h-32 bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600" />

            {/* Profile Info */}
            <div className="relative px-6 pb-6">
                {/* Avatar */}
                <div className="absolute -top-16 left-6">
                    <Avatar
                        size={120}
                        src={user?.avatar}
                        icon={<UserOutlined />}
                        className="border-4 border-white dark:border-gray-800 shadow-lg bg-gray-200 dark:bg-gray-600"
                    />
                </div>

                {/* User Details */}
                <div className="pt-20">
                    <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
                        <div>
                            <div className="flex items-center gap-3 mb-2">
                                <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                                    {user?.fullName || user?.username || t('profile.unnamed')}
                                </h1>
                                {getRoleBadge()}
                            </div>

                            {/* Contact Info */}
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
