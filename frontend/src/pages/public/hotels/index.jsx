import { useState, useMemo } from 'react'
import { useSearchParams, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Breadcrumb, Drawer, Pagination, Radio, Select, Slider } from 'antd'
import { Link } from 'react-router-dom'
import PageMeta from '@components/stores/PageMeta'
import HotelCard from '@components/ui/HotelCard'
import EmptyState from '@components/ui/EmptyState'
import LoadingSpinner from '@components/ui/LoadingSpinner'
import { ROUTES } from '@constants'
import { useHotelsQuery } from './hooks'

const HotelsList = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const [searchParams, setSearchParams] = useSearchParams()
  const [filterOpen, setFilterOpen] = useState(false)
  const [viewMode, setViewMode] = useState('grid')

  const params = useMemo(() => ({
    location: searchParams.get('location') || '',
    minPrice: searchParams.get('minPrice') ? Number(searchParams.get('minPrice')) : undefined,
    maxPrice: searchParams.get('maxPrice') ? Number(searchParams.get('maxPrice')) : undefined,
    rating: searchParams.get('rating')?.split(',').filter(Boolean) || [],
    facilities: searchParams.get('facilities')?.split(',').filter(Boolean) || [],
    page: Number(searchParams.get('page')) || 1,
    limit: 12,
    sortBy: searchParams.get('sortBy') || 'popularity',
  }), [searchParams])

  const { data, isLoading } = useHotelsQuery(params)

  const hotels = data?.data?.items ?? []
  const total = data?.data?.total ?? 0
  const totalPages = Math.ceil(total / params.limit) || 1

  const setParam = (key, value) => {
    const next = new URLSearchParams(searchParams)
    if (value === undefined || value === '' || (Array.isArray(value) && value.length === 0)) {
      next.delete(key)
    } else {
      next.set(key, Array.isArray(value) ? value.join(',') : String(value))
    }
    if (key !== 'page') next.set('page', '1')
    setSearchParams(next)
  }

  const resetFilters = () => {
    setSearchParams({})
  }

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('public.hotels.filterByLocation')}
        </label>
        <Select
          placeholder={t('public.hotels.allLocations')}
          allowClear
          className="w-full!"
          value={params.location || undefined}
          onChange={(v) => setParam('location', v)}
          options={[
            { value: 'hanoi', label: 'Hà Nội' },
            { value: 'hochiminh', label: 'Hồ Chí Minh' },
            { value: 'danang', label: 'Đà Nẵng' },
            { value: 'nhatrang', label: 'Nha Trang' },
          ]}
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('public.hotels.priceRange')} ({t('public.hotels.pricePerNight')})
        </label>
        <Slider
          range
          min={0}
          max={5000000}
          step={100000}
          value={[params.minPrice ?? 0, params.maxPrice ?? 5000000]}
          onChange={([min, max]) => {
            setParam('minPrice', min === 0 ? undefined : min)
            setParam('maxPrice', max === 5000000 ? undefined : max)
          }}
          className="mb-2"
        />
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('public.hotels.starRating')}
        </label>
        <div className="flex flex-wrap gap-2">
          {[5, 4, 3].map((star) => {
            const active = params.rating.includes(String(star))
            return (
              <button
                key={star}
                type="button"
                onClick={() => {
                  const next = active
                    ? params.rating.filter((r) => r !== String(star))
                    : [...params.rating, String(star)]
                  setParam('rating', next)
                }}
                className={`px-3 py-1 rounded-full text-sm border ${active
                    ? 'bg-primary text-white border-primary'
                    : 'bg-white dark:bg-gray-800 border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300'
                  }`}
              >
                {star} ★
              </button>
            )
          })}
        </div>
      </div>
      <div>
        <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
          {t('public.hotels.facilities')}
        </label>
        <div className="space-y-2">
          {['parking', 'wifi', 'pool', 'gym'].map((f) => {
            const key = `public.hotels.${f}`
            const checked = params.facilities.includes(f)
            return (
              <label key={f} className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={checked}
                  onChange={() => {
                    const next = checked
                      ? params.facilities.filter((x) => x !== f)
                      : [...params.facilities, f]
                    setParam('facilities', next)
                  }}
                  className="rounded"
                />
                <span className="text-gray-700 dark:text-gray-300">{t(key)}</span>
              </label>
            )
          })}
        </div>
      </div>
      <button
        type="button"
        onClick={resetFilters}
        className="w-full py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 hover:bg-gray-50 dark:hover:bg-gray-800"
      >
        {t('public.hotels.resetFilters')}
      </button>
    </div>
  )

  return (
    <>
      <PageMeta title={t('public.hotels.title')} description={t('public.hotels.title')} />
      <div className="container mx-auto py-6 px-4">
        <Breadcrumb
          className="mb-6 text-gray-600 dark:text-gray-400"
          items={[
            { title: <Link to={ROUTES.HOME}>{t('nav.home')}</Link> },
            { title: t('public.hotels.title') },
          ]}
        />

        <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
          {/* Filters - desktop */}
          <div className="hidden lg:block lg:col-span-1">
            <div className="sticky top-24 p-4 rounded-xl bg-white dark:bg-gray-800 shadow-sm border border-gray-200 dark:border-gray-700">
              {filterPanel}
            </div>
          </div>

          <div className="lg:col-span-3">
            <div className="flex flex-wrap items-center justify-between gap-4 mb-4">
              <button
                type="button"
                className="lg:hidden px-4 py-2 rounded-lg border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300"
                onClick={() => setFilterOpen(true)}
              >
                {t('common.buttons.filter')}
              </button>
              <Select
                value={params.sortBy}
                onChange={(v) => setParam('sortBy', v)}
                className="min-w-[180px]!"
                options={[
                  { value: 'popularity', label: t('public.hotels.sortPopularity') },
                  { value: 'price', label: t('public.hotels.sortPrice') },
                  { value: 'priceDesc', label: t('public.hotels.sortPriceDesc') },
                  { value: 'rating', label: t('public.hotels.sortRating') },
                ]}
              />
              <Radio.Group
                value={viewMode}
                onChange={(e) => setViewMode(e.target.value)}
                optionType="button"
                buttonStyle="solid"
                options={[
                  { value: 'grid', label: t('public.hotels.gridView') },
                  { value: 'list', label: t('public.hotels.listView') },
                ]}
              />
            </div>

            {isLoading ? (
              <div className="flex justify-center py-16">
                <LoadingSpinner />
              </div>
            ) : hotels.length === 0 ? (
              <EmptyState
                description={t('public.hotels.noHotels')}
                actionLabel={t('public.hotels.resetFilters')}
                onAction={resetFilters}
              />
            ) : (
              <>
                <div
                  className={
                    viewMode === 'grid'
                      ? 'grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4'
                      : 'flex flex-col gap-4'
                  }
                >
                  {hotels.map((hotel) => (
                    <HotelCard
                      key={hotel.id}
                      hotel={hotel}
                      onClick={() => navigate(`/hotels/${hotel.id}`)}
                    />
                  ))}
                </div>
                {totalPages > 1 && (
                  <div className="flex justify-center mt-6">
                    <Pagination
                      current={params.page}
                      total={total}
                      pageSize={params.limit}
                      showSizeChanger={false}
                      onChange={(page) => setParam('page', page)}
                    />
                  </div>
                )}
              </>
            )}
          </div>
        </div>

        <Drawer
          title={t('common.buttons.filter')}
          placement="left"
          onClose={() => setFilterOpen(false)}
          open={filterOpen}
          width={320}
        >
          {filterPanel}
        </Drawer>
      </div>
    </>
  )
}

export default HotelsList
