import { useTranslation } from 'react-i18next'
import PageMeta from '@components/stores/PageMeta'
import EmptyState from '@components/ui/EmptyState'

const Notifications = () => {
  const { t } = useTranslation()

  return (
    <>
      <PageMeta title={t('nav.notifications')} />
      <div className="py-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('nav.notifications')}</h1>
        <EmptyState description={t('customer.notifications.empty')} />
      </div>
    </>
  )
}

export default Notifications
