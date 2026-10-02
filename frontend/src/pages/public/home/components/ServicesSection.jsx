import React from 'react'
import { Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    FaWifi,
    FaSwimmingPool,
    FaParking,
    FaUtensils,
    FaConciergeBell,
    FaDumbbell,
    FaSpa,
    FaShuttleVan
} from 'react-icons/fa'
import { MdRoomService, MdLocalLaundryService } from 'react-icons/md'

const { Title, Paragraph } = Typography

const ServicesSection = () => {
    const { t } = useTranslation()

    const services = [
        {
            icon: FaWifi,
            title: t('home.services.wifi.title'),
            description: t('home.services.wifi.description'),
            color: 'from-blue-500 to-cyan-500',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        },
        {
            icon: FaSwimmingPool,
            title: t('home.services.pool.title'),
            description: t('home.services.pool.description'),
            color: 'from-cyan-500 to-teal-500',
            bgColor: 'bg-cyan-50 dark:bg-cyan-900/20'
        },
        {
            icon: FaParking,
            title: t('home.services.parking.title'),
            description: t('home.services.parking.description'),
            color: 'from-purple-500 to-indigo-500',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20'
        },
        {
            icon: FaUtensils,
            title: t('home.services.restaurant.title'),
            description: t('home.services.restaurant.description'),
            color: 'from-orange-500 to-red-500',
            bgColor: 'bg-orange-50 dark:bg-orange-900/20'
        },
        {
            icon: FaConciergeBell,
            title: t('home.services.concierge.title'),
            description: t('home.services.concierge.description'),
            color: 'from-amber-500 to-yellow-500',
            bgColor: 'bg-amber-50 dark:bg-amber-900/20'
        },
        {
            icon: FaDumbbell,
            title: t('home.services.gym.title'),
            description: t('home.services.gym.description'),
            color: 'from-green-500 to-emerald-500',
            bgColor: 'bg-green-50 dark:bg-green-900/20'
        },
        {
            icon: FaSpa,
            title: t('home.services.spa.title'),
            description: t('home.services.spa.description'),
            color: 'from-pink-500 to-rose-500',
            bgColor: 'bg-pink-50 dark:bg-pink-900/20'
        },
        {
            icon: FaShuttleVan,
            title: t('home.services.shuttle.title'),
            description: t('home.services.shuttle.description'),
            color: 'from-indigo-500 to-purple-500',
            bgColor: 'bg-indigo-50 dark:bg-indigo-900/20'
        }
    ]

    return (
        <section className="py-20 bg-white dark:bg-gray-800">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full text-sm font-semibold mb-4">
                        {t('home.services.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('home.services.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('home.services.subtitle')}
                    </Paragraph>
                </div>

                {/* Services Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {services.map((service, index) => (
                        <div
                            key={index}
                            className={`group p-6 rounded-2xl ${service.bgColor} hover:shadow-xl hover:-translate-y-2 transition-all duration-300`}
                        >
                            <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-linear-to-br ${service.color} text-white mb-4 group-hover:scale-110 transition-transform`}>
                                <service.icon className="text-2xl" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                                {service.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                                {service.description}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Bottom Banner */}
                <div className="mt-16 relative rounded-3xl overflow-hidden">
                    <div
                        className="absolute inset-0 bg-cover bg-center"
                        style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1200')" }}
                    ></div>
                    <div className="absolute inset-0 bg-linear-to-r from-blue-900/90 via-indigo-900/85 to-purple-900/90"></div>
                    <div className="relative z-10 p-10 md:p-16 text-center text-white">
                        <Title level={3} className="text-2xl! md:text-3xl! font-bold! text-white! mb-4!">
                            {t('home.services.bannerTitle')}
                        </Title>
                        <Paragraph className="text-lg text-blue-100 max-w-2xl mx-auto mb-6">
                            {t('home.services.bannerSubtitle')}
                        </Paragraph>
                        <div className="flex flex-wrap justify-center gap-6">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                    <MdRoomService className="text-2xl" />
                                </div>
                                <div className="text-left">
                                    <div className="font-bold">24/7</div>
                                    <div className="text-sm text-blue-200">{t('home.services.roomService')}</div>
                                </div>
                            </div>
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-white/20 rounded-xl flex items-center justify-center">
                                    <MdLocalLaundryService className="text-2xl" />
                                </div>
                                <div className="text-left">
                                    <div className="font-bold">{t('home.services.express')}</div>
                                    <div className="text-sm text-blue-200">{t('home.services.laundry')}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default ServicesSection
