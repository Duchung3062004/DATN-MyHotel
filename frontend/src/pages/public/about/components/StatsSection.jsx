import React from 'react'
import { useTranslation } from 'react-i18next'
import { FaHotel, FaUsers, FaGlobe, FaStar } from 'react-icons/fa'

const StatsSection = () => {
    const { t } = useTranslation()

    const stats = [
        {
            icon: FaHotel,
            value: '500+',
            label: t('public.about.stats.hotels'),
            gradient: 'from-blue-500 to-cyan-500',
            shadow: 'shadow-blue-500/30'
        },
        {
            icon: FaUsers,
            value: '100K+',
            label: t('public.about.stats.customers'),
            gradient: 'from-purple-500 to-pink-500',
            shadow: 'shadow-purple-500/30'
        },
        {
            icon: FaGlobe,
            value: '50+',
            label: t('public.about.stats.cities'),
            gradient: 'from-green-500 to-emerald-500',
            shadow: 'shadow-green-500/30'
        },
        {
            icon: FaStar,
            value: '4.8',
            label: t('public.about.stats.rating'),
            gradient: 'from-orange-500 to-yellow-500',
            shadow: 'shadow-orange-500/30'
        }
    ]

    return (
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4">
                <div className="grid grid-cols-2 lg:grid-cols-4 gap-6 md:gap-8">
                    {stats.map((stat, index) => (
                        <div
                            key={index}
                            className="text-center group"
                        >
                            <div className={`inline-flex items-center justify-center w-20 h-20 mb-5 rounded-2xl bg-linear-to-br ${stat.gradient} text-white shadow-lg ${stat.shadow} transform group-hover:scale-110 transition-transform duration-300`}>
                                <stat.icon className="text-3xl" />
                            </div>
                            <div className="text-4xl md:text-5xl font-bold text-gray-900 dark:text-white mb-2">
                                {stat.value}
                            </div>
                            <div className="text-gray-600 dark:text-gray-400 font-medium">{stat.label}</div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default StatsSection
