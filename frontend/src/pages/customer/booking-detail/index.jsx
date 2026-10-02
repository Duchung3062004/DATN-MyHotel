import { useParams, Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageMeta from '@components/stores/PageMeta'
import { ROUTES } from '@constants'

const BookingDetail = () => {
  const { id } = useParams()
  const { t } = useTranslation()

  return (
    <>
      <PageMeta title={t('customer.bookingDetail.title')} />
      <div className="py-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('customer.bookingDetail.title')}</h1>
        <p className="text-gray-600 dark:text-gray-400">Booking ID: {id}</p>
        <Link to={ROUTES.CUSTOMER_BOOKINGS} className="text-primary mt-4 inline-block">{t('nav.myBookings')}</Link>
      </div>
    </>
  )
}

export default BookingDetail
