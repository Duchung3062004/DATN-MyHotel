import { useSearchParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import PageMeta from '@components/stores/PageMeta'
import HotelCard from '@components/ui/HotelCard'
import EmptyState from '@components/ui/EmptyState'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import { ROUTES } from '@constants'
import { useHotelsQuery } from '@pages/public/hotels/hooks'

const Search = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams] = useSearchParams()
  const location = searchParams.get('location') || ''
  const checkin = searchParams.get('checkin') || ''
  const checkout = searchParams.get('checkout') || ''
  const guests = searchParams.get('guests') || ''
  const page = Number(searchParams.get('page')) || 1

  const params = {
    location,
    page,
    limit: 12,
    sortBy: searchParams.get('sortBy') || 'popularity',
  }
  const { data, isLoading } = useHotelsQuery(params)
  const hotels = data?.data?.items ?? []
  const total = data?.data?.total ?? 0

  return (
    <>
      <PageMeta title={t('public.search.title')} description={t('public.search.description')} />
      <div className="container mx-auto py-6 px-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">
          {t('public.search.title')}
        </h1>
        {(location || checkin || checkout) && (
          <p className="text-gray-600 dark:text-gray-400 mb-6">
            {location && `${t('public.search.location')}: ${location}`}
            {checkin && ` • ${t('public.home.checkIn')}: ${checkin}`}
            {checkout && ` • ${t('public.home.checkOut')}: ${checkout}`}
            {guests && ` • ${t('public.home.guests')}: ${guests}`}
          </p>
        )}

        {isLoading ? (
          <div className="flex justify-center py-16">
            <LoadingSpinner />
          </div>
        ) : hotels.length === 0 ? (
          <EmptyState
            description={t('public.search.noResults')}
            actionLabel={t('public.hotels.resetFilters')}
            onAction={() => navigate(ROUTES.HOTELS)}
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
            {hotels.map((hotel) => (
              <HotelCard
                key={hotel.id}
                hotel={hotel}
                onClick={() => navigate(`/hotels/${hotel.id}`)}
              />
            ))}
          </div>
        )}
      </div>
    </>
  )
}

export default Search
