import React from 'react'
import { useTranslation } from 'react-i18next'
import { Typography } from 'antd'
import { FaShieldAlt, FaHeart, FaHandshake, FaHeadset } from 'react-icons/fa'

const { Title, Paragraph } = Typography

const ValuesSection = () => {
    const { t } = useTranslation()

    const values = [
        {
            icon: FaShieldAlt,
            title: t('public.about.values.trust.title'),
            description: t('public.about.values.trust.description'),
            gradient: 'from-blue-500 to-indigo-500',
            image: 'https://images.unsplash.com/photo-1560472354-b33ff0c44a43?w=400&h=300&fit=crop'
        },
        {
            icon: FaHeart,
            title: t('public.about.values.quality.title'),
            description: t('public.about.values.quality.description'),
            gradient: 'from-rose-500 to-pink-500',
            image: 'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=300&fit=crop'
        },
        {
            icon: FaHandshake,
            title: t('public.about.values.transparency.title'),
            description: t('public.about.values.transparency.description'),
            gradient: 'from-emerald-500 to-teal-500',
            image: 'https://images.unsplash.com/photo-1521791136064-7986c2920216?w=400&h=300&fit=crop'
        },
        {
            icon: FaHeadset,
            title: t('public.about.values.support.title'),
            description: t('public.about.values.support.description'),
            gradient: 'from-amber-500 to-orange-500',
            image: 'https://images.unsplash.com/photo-1553775282-20af80779df7?w=400&h=300&fit=crop'
        }
    ]

    return (
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4">
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-rose-100 dark:bg-rose-900/30 text-rose-600 dark:text-rose-400 rounded-full text-sm font-semibold mb-4">
                        {t('public.about.values.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('public.about.values.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('public.about.values.subtitle')}
                    </Paragraph>
                </div>

                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                    {values.map((value, index) => (
                        <div
                            key={index}
                            className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300"
                        >
                            <div className="relative h-48 overflow-hidden">
                                <img
                                    src={value.image}
                                    alt={value.title}
                                    className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                                />
                                <div className="absolute inset-0 bg-black/20 group-hover:bg-black/10 transition-colors duration-300"></div>
                                <div className="absolute -bottom-6 left-1/2 -translate-x-1/2">
                                    <div className={`w-14 h-14 bg-linear-to-br ${value.gradient} rounded-xl flex items-center justify-center shadow-lg ring-4 ring-white dark:ring-gray-800`}>
                                        <value.icon className="text-white text-xl" />
                                    </div>
                                </div>
                            </div>
                            <div className="pt-10 pb-6 px-6 text-center">
                                <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{value.title}</h4>
                                <p className="text-gray-600 dark:text-gray-400 text-sm leading-relaxed">{value.description}</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default ValuesSection
