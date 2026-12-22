import React, { useState } from 'react'
import { Button, DatePicker, InputNumber, Select } from 'antd'
import { useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FaSearch, FaStar, FaUsers, FaHotel, FaClock, FaPlay, FaCheckCircle, FaMapMarkerAlt } from 'react-icons/fa'
import { MdVerified, MdSecurity } from 'react-icons/md'
import { toPickerDate } from '@utils/bookingAvailability'
import { useCondos } from '@pages/public/room/hooks'

const { RangePicker } = DatePicker

const Hero = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [dateRange, setDateRange] = useState(null)
    const [guests, setGuests] = useState(null)
    const [hotelId, setHotelId] = useState('')
    const { data: hotelsData, isLoading: isLoadingHotels } = useCondos()

    const handleSearch = () => {
        const searchParams = new URLSearchParams()
        const [checkIn, checkOut] = dateRange || []

        if (hotelId) {
            searchParams.set('hotelId', hotelId)
        }
        if (guests) {
            searchParams.set('capacity', String(guests))
        }
        if (checkIn) {
            searchParams.set('checkIn', checkIn.format('YYYY-MM-DD'))
        }
        if (checkOut) {
            searchParams.set('checkOut', checkOut.format('YYYY-MM-DD'))
        }
        searchParams.set('status', 'AVAILABLE')

        const search = searchParams.toString()
        navigate(
            {
                pathname: '/rooms',
                search: search ? `?${search}` : '',
                hash: 'results'
            },
            {
                state: {
                    scrollToResults: true
                }
            }
        )
    }

    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId)
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    }

    const stats = [
        { value: '500+', label: t('home.hero.stats.hotels'), icon: FaHotel, color: 'from-blue-500 to-cyan-500' },
        { value: '100K+', label: t('home.hero.stats.customers'), icon: FaUsers, color: 'from-purple-500 to-pink-500' },
        { value: '4.9', label: t('home.hero.stats.rating'), icon: FaStar, color: 'from-yellow-500 to-orange-500' },
        { value: '24/7', label: t('home.hero.stats.support'), icon: FaClock, color: 'from-green-500 to-emerald-500' }
    ]

    const features = [
        { icon: MdVerified, text: t('home.hero.features.verified') },
        { icon: MdSecurity, text: t('home.hero.features.secure') },
        { icon: FaCheckCircle, text: t('home.hero.features.guarantee') }
    ]
    const hotelOptions = (hotelsData?.data?.items || hotelsData?.data?.hotels || []).map((hotel) => ({
        value: hotel.id,
        label: hotel.name
    }))

    return (
        <section className="relative min-h-screen flex items-center overflow-hidden">
            {/* Background */}
            <div className="absolute inset-0 bg-linear-to-br from-blue-900 via-indigo-900 to-purple-900"></div>
            <div
                className="absolute inset-0 bg-cover bg-center opacity-30"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920')" }}
            ></div>
            <div className="absolute inset-0 bg-linear-to-t from-black/50 via-transparent to-black/30"></div>

            {/* Animated shapes */}
            <div className="absolute top-20 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-20 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 right-1/4 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

            {/* Main content */}
            <div className="container mx-auto px-4 relative z-10 py-20">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    {/* Left Content */}
                    <div className="text-white">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full mb-6">
                            <FaStar className="text-yellow-400" />
                            <span className="text-sm font-medium">{t('home.hero.badge')}</span>
                        </div>

                        {/* Title */}
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                            {t('home.hero.title')}
                            <span className="block mt-2 bg-linear-to-r from-cyan-400 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                                {t('home.hero.titleHighlight')}
                            </span>
                        </h1>

                        {/* Subtitle */}
                        <p className="text-xl text-blue-100 mb-8 max-w-xl leading-relaxed">
                            {t('home.hero.subtitle')}
                        </p>

                        {/* Feature badges */}
                        <div className="flex flex-wrap gap-3 mb-8">
                            {features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full"
                                >
                                    <feature.icon className="text-green-400" />
                                    <span className="text-sm">{feature.text}</span>
                                </div>
                            ))}
                        </div>

                        {/* CTA Buttons */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Button
                                type="primary"
                                size="large"
                                onClick={() => scrollToSection('room')}
                                className="h-14 px-8 text-lg font-semibold rounded-xl bg-linear-to-r from-blue-500 to-indigo-600 border-none hover:shadow-lg hover:shadow-blue-500/30 transition-all duration-300"
                            >
                                {t('home.hero.exploreRooms')}
                            </Button>
                            <Button
                                size="large"
                                onClick={() => scrollToSection('contact')}
                                className="h-14 px-8 text-lg font-semibold rounded-xl bg-transparent! text-white! border-2! border-white/50! hover:bg-white/10! transition-all duration-300"
                            >
                                {t('home.hero.contactUs')}
                            </Button>
                        </div>
                    </div>

                    {/* Right Content - Search Card & Stats */}
                    <div className="space-y-6">
                        {/* Search Card */}
                        <div className="bg-white dark:bg-gray-800 rounded-3xl p-6 shadow-2xl">
                            <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                                <FaSearch className="text-blue-500" />
                                {t('home.hero.searchTitle')}
                            </h3>

                            <div className="space-y-4">
                                {/* Hotel */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        {t('home.hero.hotel')}
                                    </label>
                                    <Select
                                        value={hotelId || undefined}
                                        onChange={(value) => setHotelId(value || '')}
                                        placeholder={t('home.hero.hotelPlaceholder')}
                                        options={hotelOptions}
                                        allowClear
                                        loading={isLoadingHotels}
                                        className="w-full"
                                        size="large"
                                    />
                                </div>

                                {/* Date Range */}
                                <div>
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        {t('home.hero.dateRange')}
                                    </label>
                                    <RangePicker
                                        className="w-full h-12 rounded-xl"
                                        placeholder={[t('home.hero.checkIn'), t('home.hero.checkOut')]}
                                        value={dateRange}
                                        onChange={setDateRange}
                                        disabledDate={(current, { from }) => current.isBefore(toPickerDate(new Date()), 'day') || (!!from && current.isSame(from, 'day'))}
                                    />
                                </div>

                                {/* Guests */}
                                <div className="w-44!">
                                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                                        {t('home.hero.guests')}
                                    </label>
                                    <InputNumber
                                        className="w-full! h-12! rounded-xl!"
                                        min={1}
                                        max={10}
                                        value={guests}
                                        onChange={setGuests}
                                        placeholder={t('home.hero.guestsPlaceholder')}
                                        prefix={<FaUsers className="text-gray-400 mr-2" />}
                                    />
                                </div>

                                {/* Search Button */}
                                <Button
                                    type="primary"
                                    size="large"
                                    onClick={handleSearch}
                                    className="w-full h-14 text-lg font-semibold rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-none hover:from-blue-700 hover:to-indigo-700 transition-all duration-300"
                                    icon={<FaSearch />}
                                >
                                    {t('home.hero.searchButton')}
                                </Button>
                            </div>

                            {/* Quick links */}
                            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                <div className="flex items-center justify-between text-sm">
                                    <span className="text-gray-500 dark:text-gray-400">{t('home.hero.popularDestinations')}</span>
                                </div>
                                <div className="flex flex-wrap gap-2 mt-2">
                                    {['Hồ Chí Minh', 'Hà Nội', 'Đà Nẵng', 'Nha Trang'].map((city, index) => (
                                        <span
                                            key={index}
                                            className="inline-flex items-center gap-1 px-3 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-xs cursor-pointer hover:bg-blue-100 dark:hover:bg-blue-900/30 hover:text-blue-600 transition-colors"
                                        >
                                            <FaMapMarkerAlt className="text-xs" />
                                            {city}
                                        </span>
                                    ))}
                                </div>
                            </div>
                        </div>

                        {/* Video Card */}
                        <div className="relative rounded-2xl overflow-hidden group cursor-pointer hidden md:block">
                            <img
                                src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&h=200&fit=crop"
                                alt="Hotel Video"
                                className="w-full h-32 object-cover group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-black/40 group-hover:bg-black/30 transition-colors"></div>
                            <div className="absolute inset-0 flex items-center justify-center">
                                <div className="w-12 h-12 bg-white/90 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                                    <FaPlay className="text-blue-600 ml-1" />
                                </div>
                            </div>
                            <div className="absolute bottom-3 left-3 text-white text-sm font-medium">
                                {t('home.hero.watchVideo')}
                            </div>
                        </div>
                    </div>
                </div>

                {/* Stats Bar */}
                <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 text-center hover:bg-white/15 transition-all duration-300 group"
                        >
                            <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-linear-to-br ${stat.color} mb-3 group-hover:scale-110 transition-transform`}>
                                <stat.icon className="text-white text-xl" />
                            </div>
                            <div className="text-3xl font-bold text-white mb-1">{stat.value}</div>
                            <div className="text-sm text-blue-200">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>

            {/* Wave divider */}
            <div className="absolute bottom-0 left-0 right-0">
                <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg" className="w-full">
                    <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" className="fill-gray-50 dark:fill-gray-900" />
                </svg>
            </div>
        </section>
    )
}

export default Hero
