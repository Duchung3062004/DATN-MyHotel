import { useTranslation } from 'react-i18next'
import PageMeta from '@components/stores/PageMeta'
import { ProfileHeader, ProfileForm } from './components'
import { useSelector } from 'react-redux'
import { selectUser } from '../../../store/slices/authSlice'

const Profile = () => {
    const { t } = useTranslation()
    const currentUser = useSelector(selectUser)

    return (
        <>
            <PageMeta title={t('profile.title')} />
            <div className="py-6 space-y-6 max-w-5xl mx-auto">
                {/* <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
                    {t('profile.title')}
                </h1> */}
                <ProfileHeader user={currentUser} />
                <ProfileForm user={currentUser} />
            </div>
        </>
    )
}

export default Profile
