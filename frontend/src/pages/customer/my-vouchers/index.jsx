import { useTranslation } from 'react-i18next'
import PageMeta from '@components/stores/PageMeta'
import EmptyState from '@components/ui/EmptyState'
import { ROUTES } from '@constants'

const MyVouchers = () => {
  const { t } = useTranslation()

  return (
    <>
      <PageMeta title={t('nav.myVouchers')} />
      <div className="py-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('nav.myVouchers')}</h1>
        <EmptyState description={t('customer.myVouchers.empty')} />
      </div>
    </>
  )
}

export default MyVouchers
