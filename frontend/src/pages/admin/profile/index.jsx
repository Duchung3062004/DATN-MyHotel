import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Alert } from 'antd'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { selectUser } from '@store/slices/authSlice'
import { ProfileHeader, ProfileForm } from './components'
import { useGetAdminProfileQuery } from './hooks'

const AdminProfile = () => {
    const { t } = useTranslation()
    const currentUser = useSelector(selectUser)
    const { data: profileUser, isLoading, isError } = useGetAdminProfileQuery()

    if (!currentUser?.id) {
        return (
            <>
                <PageMeta title={t('admin.profile.title')} />
                <PageHeader title={t('admin.profile.title')} subtitle={t('admin.profile.description')} />
                <Alert type="warning" message={t('admin.profile.noUser')} showIcon className="rounded-xl" />
            </>
        )
    }

    return (
        <>
            <PageMeta title={t('admin.profile.title')} />
            <PageHeader title={t('admin.profile.title')} subtitle={t('admin.profile.description')} />

            <div className="py-2 space-y-6">
                {!isLoading && !isError && profileUser && <ProfileHeader user={profileUser} />}
                <ProfileForm user={profileUser} isLoading={isLoading} isError={isError} />
            </div>
        </>
    )
}

export default AdminProfile
