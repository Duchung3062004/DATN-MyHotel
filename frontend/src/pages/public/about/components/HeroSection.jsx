import React from 'react'
import { useTranslation } from 'react-i18next'
import { FaAward, FaStar, FaMapMarkerAlt, FaPhoneAlt, FaClock, FaPlay } from 'react-icons/fa'
import { MdVerified, MdSecurity, MdSpeed } from 'react-icons/md'
import { BsStarFill } from 'react-icons/bs'

const HeroSection = () => {
    const { t } = useTranslation()

    const features = [
        { icon: MdVerified, text: t('public.about.features.verified') },
        { icon: MdSecurity, text: t('public.about.features.secure') },
        { icon: MdSpeed, text: t('public.about.features.fast') },
        { icon: FaStar, text: t('public.about.features.bestPrice') }
    ]

    const quickInfo = [
        { icon: FaMapMarkerAlt, label: t('public.about.hero.location'), value: 'TP. Hồ Chí Minh, Việt Nam' },
        { icon: FaPhoneAlt, label: t('public.about.hero.hotline'), value: '1900 1234' },
        { icon: FaClock, label: t('public.about.hero.support'), value: '24/7' }
    ]

    return (
        <section className="relative min-h-screen flex items-center overflow-hidden">
            {/* Background layers */}
            <div className="absolute inset-0 bg-linear-to-br from-blue-600 via-indigo-600 to-purple-700"></div>
            <div
                className="absolute inset-0 bg-cover bg-center opacity-20"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1566073771259-6a8506099945?w=1920')" }}
            ></div>
            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-black/20 to-transparent"></div>

            {/* Animated decorative shapes */}
            <div className="absolute top-20 left-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-32 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>
            <div className="absolute top-1/2 left-1/4 w-64 h-64 bg-cyan-500/15 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '2s' }}></div>

            {/* Main content */}
            <div className="container mx-auto px-4 relative z-10 py-20">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    {/* Left content */}
                    <div className="text-white">
                        {/* Badge */}
                        <div className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-5 py-2.5 rounded-full mb-6">
                            <FaAward className="text-yellow-400 text-lg" />
                            <span className="text-sm font-medium">{t('public.about.hero.badge')}</span>
                        </div>

                        {/* Title */}
                        <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold mb-6 leading-tight">
                            {t('public.about.hero.title')}
                        </h1>

                        {/* Subtitle */}
                        <p className="text-xl md:text-2xl text-blue-100 mb-8 leading-relaxed">
                            {t('public.about.hero.subtitle')}
                        </p>

                        {/* Quick info cards */}
                        <div className="flex flex-wrap gap-4 mb-8">
                            {quickInfo.map((info, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-3 bg-white/10 backdrop-blur-sm px-4 py-3 rounded-xl"
                                >
                                    <div className="w-10 h-10 bg-white/20 rounded-lg flex items-center justify-center">
                                        <info.icon className="text-white text-lg" />
                                    </div>
                                    <div>
                                        <div className="text-xs text-blue-200">{info.label}</div>
                                        <div className="text-sm font-semibold">{info.value}</div>
                                    </div>
                                </div>
                            ))}
                        </div>

                        {/* Feature badges */}
                        <div className="flex flex-wrap gap-3">
                            {features.map((feature, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2.5 rounded-full hover:bg-white/20 transition-all duration-300"
                                >
                                    <feature.icon className="text-green-400 text-lg" />
                                    <span className="text-sm font-medium">{feature.text}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Right content - Stats & Video */}
                    <div className="hidden lg:block">
                        <div className="relative">
                            {/* Main image/video card */}
                            <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                                <img
                                    src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=600&h=400&fit=crop"
                                    alt="Hotel"
                                    className="w-full h-[400px] object-cover"
                                />
                                <div className="absolute inset-0 bg-black/30"></div>

                                {/* Play button */}
                                <button className="absolute inset-0 flex items-center justify-center group">
                                    <div className="w-20 h-20 bg-white/90 rounded-full flex items-center justify-center shadow-xl group-hover:scale-110 transition-transform duration-300">
                                        <FaPlay className="text-blue-600 text-2xl ml-1" />
                                    </div>
                                </button>

                                {/* Video label */}
                                <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-4 py-2 rounded-lg">
                                    <span className="text-gray-800 text-sm font-medium">{t('public.about.hero.watchVideo')}</span>
                                </div>
                            </div>

                            {/* Floating stats cards */}
                            <div className="absolute -top-6 -left-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center">
                                        <FaStar className="text-white text-xl" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">4.8/5</div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">{t('public.about.hero.rating')}</div>
                                    </div>
                                </div>
                            </div>

                            <div className="absolute -bottom-6 -right-6 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-5">
                                <div className="flex items-center gap-3">
                                    <div className="w-12 h-12 bg-linear-to-br from-green-500 to-emerald-600 rounded-xl flex items-center justify-center">
                                        <BsStarFill className="text-white text-xl" />
                                    </div>
                                    <div>
                                        <div className="text-2xl font-bold text-gray-900 dark:text-white">100K+</div>
                                        <div className="text-sm text-gray-500 dark:text-gray-400">{t('public.about.hero.happyCustomers')}</div>
                                    </div>
                                </div>
                            </div>

                            {/* Reviews floating */}
                            <div className="absolute top-1/2 -right-10 transform -translate-y-1/2 bg-white dark:bg-gray-800 rounded-2xl shadow-xl p-4 max-w-[200px]">
                                <div className="flex items-center gap-2 mb-2">
                                    <div className="flex -space-x-2">
                                        {[1, 2, 3].map((i) => (
                                            <img
                                                key={i}
                                                src={`https://i.pravatar.cc/40?img=${i + 10}`}
                                                alt={`User ${i}`}
                                                className="w-8 h-8 rounded-full border-2 border-white"
                                            />
                                        ))}
                                    </div>
                                    <span className="text-sm text-gray-600 dark:text-gray-400">+2.5K</span>
                                </div>
                                <div className="text-xs text-gray-500 dark:text-gray-400">{t('public.about.hero.recentBookings')}</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Bottom stats bar */}
                <div className="mt-16 grid grid-cols-2 md:grid-cols-4 gap-4">
                    {[
                        { value: '500+', label: t('public.about.stats.hotels'), color: 'from-blue-400 to-cyan-400' },
                        { value: '50+', label: t('public.about.stats.cities'), color: 'from-purple-400 to-pink-400' },
                        { value: '9+', label: t('public.about.hero.yearsExp'), color: 'from-green-400 to-emerald-400' },
                        { value: '24/7', label: t('public.about.hero.supportTime'), color: 'from-orange-400 to-yellow-400' }
                    ].map((stat, index) => (
                        <div
                            key={index}
                            className="bg-white/10 backdrop-blur-sm rounded-2xl p-5 text-center hover:bg-white/20 transition-all duration-300"
                        >
                            <div className={`text-3xl md:text-4xl font-bold bg-linear-to-r ${stat.color} bg-clip-text text-transparent`}>
                                {stat.value}
                            </div>
                            <div className="text-sm text-blue-100 mt-1">{stat.label}</div>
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

export default HeroSection
