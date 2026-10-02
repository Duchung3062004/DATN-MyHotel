import { useParams, Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Breadcrumb, Button, Rate, Tabs } from 'antd'
import PageMeta from '@components/stores/PageMeta'
import HotelCard from '@components/ui/HotelCard'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import { ROUTES } from '@constants'
import { useHotelDetailQuery, useSimilarHotelsQuery } from './hooks'

const HotelDetail = () => {
  const { id } = useParams()
  const { t } = useTranslation()
  const navigate = useNavigate()

  const { data, isLoading } = useHotelDetailQuery(id)
  const { data: similarData } = useSimilarHotelsQuery(id)

  const hotel = data?.data
  const similarHotels = similarData?.data?.items ?? []

  if (isLoading) {
    return (
      <div className="flex justify-center items-center min-h-[60vh]">
        <LoadingSpinner />
      </div>
    )
  }

  if (!hotel) {
    return (
      <div className="container mx-auto py-12 px-4 text-center text-gray-600 dark:text-gray-400">
        <p>{t('common.messages.notFound')}</p>
        <Link to={ROUTES.HOTELS}>{t('public.hotels.title')}</Link>
      </div>
    )
  }

  const handleBookNow = () => {
    navigate(ROUTES.LOGIN, { state: { from: `/booking/new?hotelId=${id}` } })
  }

  const tabItems = [
    {
      key: 'overview',
      label: t('public.hotelDetail.overview'),
      children: (
        <div className="prose dark:prose-invert max-w-none">
          <p className="text-gray-600 dark:text-gray-400">{hotel.description || hotel.address}</p>
          <h4 className="mt-4">{t('public.hotelDetail.facilities')}</h4>
          <ul className="list-disc pl-6">
            {hotel.hasParking && <li>{t('public.hotels.parking')}</li>}
            <li>{t('public.hotels.wifi')}</li>
          </ul>
        </div>
      ),
    },
    {
      key: 'rooms',
      label: t('public.hotelDetail.rooms'),
      children: (
        <div className="text-gray-600 dark:text-gray-400">
          {t('public.hotelDetail.startingFrom')} {hotel.startingPrice != null ? `${Number(hotel.startingPrice).toLocaleString()} VND` : '—'} {t('public.hotelDetail.perNight')}
        </div>
      ),
    },
    {
      key: 'reviews',
      label: t('public.hotelDetail.reviews'),
      children: (
        <div className="flex items-center gap-4">
          <Rate disabled value={hotel.avgRating ?? 0} />
          <span>{t('public.hotelDetail.averageRating')}</span>
        </div>
      ),
    },
    {
      key: 'location',
      label: t('public.hotelDetail.location'),
      children: (
        <p className="text-gray-600 dark:text-gray-400">
          {hotel.address}
          <Button type="link" className="ml-2">{t('public.hotelDetail.directions')}</Button>
        </p>
      ),
    },
  ]

  return (
    <>
      <PageMeta title={hotel.name} description={hotel.address} />
      <div className="container mx-auto py-6 px-4">
        <Breadcrumb
          className="mb-6 text-gray-600 dark:text-gray-400"
          items={[
            { title: <Link to={ROUTES.HOME}>{t('nav.home')}</Link> },
            { title: <Link to={ROUTES.HOTELS}>{t('nav.hotels')}</Link> },
            { title: hotel.name },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <div className="rounded-xl overflow-hidden bg-gray-100 dark:bg-gray-800">
              <img
                src={hotel.bannerURL}
                alt={hotel.name}
                className="w-full h-80 object-cover"
              />
            </div>
            <Tabs items={tabItems} className="bg-white dark:bg-gray-800 rounded-xl p-4" />
          </div>
          <div className="lg:col-span-1">
            <div className="sticky top-24 rounded-xl border border-gray-200 dark:border-gray-700 bg-white dark:bg-gray-800 p-6 shadow-sm">
              <h1 className="text-2xl font-bold text-gray-900 dark:text-white mb-2">{hotel.name}</h1>
              <Rate disabled value={hotel.avgRating ?? 0} className="mb-4" />
              <p className="text-gray-600 dark:text-gray-400 mb-4">{hotel.address}</p>
              {hotel.phone && <p className="text-sm text-gray-600 dark:text-gray-400">Tel: {hotel.phone}</p>}
              {hotel.email && <p className="text-sm text-gray-600 dark:text-gray-400">Email: {hotel.email}</p>}
              <Button type="primary" size="large" className="w-full! mt-4!" onClick={handleBookNow}>
                {t('public.hotelDetail.bookNow')}
              </Button>
            </div>
          </div>
        </div>

        {similarHotels.length > 0 && (
          <section className="mt-12">
            <h2 className="text-xl font-semibold text-gray-900 dark:text-white mb-4">
              {t('public.hotelDetail.similarHotels')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {similarHotels.slice(0, 3).map((h) => (
                <HotelCard
                  key={h.id}
                  hotel={h}
                  onClick={() => navigate(`/hotels/${h.id}`)}
                />
              ))}
            </div>
          </section>
        )}
      </div>
    </>
  )
}

export default HotelDetail
