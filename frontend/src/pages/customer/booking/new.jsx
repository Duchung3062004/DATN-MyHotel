import { useTranslation } from 'react-i18next'
import { useSearchParams, Link } from 'react-router-dom'
import PageMeta from '@components/stores/PageMeta'
import { ROUTES } from '@constants'

const BookingNew = () => {
  const { t } = useTranslation()
  const [searchParams] = useSearchParams()
  const hotelId = searchParams.get('hotelId')
  const roomTypeId = searchParams.get('roomTypeId')

  return (
    <>
      <PageMeta title={t('booking.newBooking')} />
      <div className="py-6">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-4">{t('booking.newBooking')}</h1>
        <p className="text-gray-600 dark:text-gray-400">
          {t('booking.bookingDetails')} — hotelId: {hotelId || '—'}, roomTypeId: {roomTypeId || '—'}
        </p>
        <Link to={ROUTES.HOTELS} className="text-primary mt-4 inline-block">{t('nav.hotels')}</Link>
      </div>
    </>
  )
}

export default BookingNew
