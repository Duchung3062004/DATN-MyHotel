import React from 'react'
import { Button, Typography } from 'antd'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
    FaCheckCircle,
    FaHotel,
    FaUsers,
    FaTrophy,
    FaArrowRight
} from 'react-icons/fa'

const { Title, Paragraph } = Typography

const AboutSection = () => {
    const { t } = useTranslation()

    const highlights = [
        t('home.about.highlight1'),
        t('home.about.highlight2'),
        t('home.about.highlight3'),
        t('home.about.highlight4')
    ]

    const scrollToContact = () => {
        const element = document.getElementById('contact')
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    }

    return (
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4">
                <div className="grid lg:grid-cols-2 gap-12 items-center">
                    {/* Image Side */}
                    <div className="relative">
                        <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                            <img
                                src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800&h=600&fit=crop"
                                alt="Hotel"
                                className="w-full h-auto object-cover"
                            />
                            <div className="absolute inset-0 bg-linear-to-t from-black/30 to-transparent"></div>
                        </div>

                        {/* Floating Stats Card */}
                        <div className="absolute -bottom-6 -right-6 bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-xl hidden md:block">
                            <div className="flex items-center gap-4">
                                <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-indigo-500 rounded-xl flex items-center justify-center">
                                    <FaHotel className="text-white text-2xl" />
                                </div>
                                <div>
                                    <div className="text-3xl font-bold text-gray-900 dark:text-white">500+</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">{t('home.about.hotels')}</div>
                                </div>
                            </div>
                        </div>

                        {/* Experience Badge */}
                        <div className="absolute -top-4 -left-4 bg-linear-to-br from-blue-600 to-indigo-600 text-white rounded-2xl p-4 shadow-xl hidden md:block">
                            <div className="text-3xl font-bold">9+</div>
                            <div className="text-sm">{t('home.about.yearsExp')}</div>
                        </div>

                        {/* Award Badge */}
                        <div className="absolute top-1/2 -right-4 transform -translate-y-1/2 bg-white dark:bg-gray-800 rounded-2xl p-4 shadow-xl hidden md:flex items-center gap-3">
                            <div className="w-12 h-12 bg-linear-to-br from-yellow-400 to-orange-500 rounded-xl flex items-center justify-center">
                                <FaTrophy className="text-white text-xl" />
                            </div>
                            <div>
                                <div className="text-sm font-bold text-gray-900 dark:text-white">{t('home.about.awardTitle')}</div>
                                <div className="text-xs text-gray-600 dark:text-gray-400">{t('home.about.awardYear')}</div>
                            </div>
                        </div>
                    </div>

                    {/* Content Side */}
                    <div>
                        <div className="inline-block px-4 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-semibold mb-4">
                            {t('home.about.badge')}
                        </div>

                        <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-6!">
                            {t('home.about.title')}
                        </Title>

                        <Paragraph className="text-lg text-gray-600 dark:text-gray-400 mb-4 leading-relaxed">
                            {t('home.about.description1')}
                        </Paragraph>

                        <Paragraph className="text-lg text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                            {t('home.about.description2')}
                        </Paragraph>

                        {/* Highlights */}
                        <div className="grid sm:grid-cols-2 gap-4 mb-8">
                            {highlights.map((highlight, index) => (
                                <div key={index} className="flex items-center gap-3">
                                    <div className="w-6 h-6 bg-green-100 dark:bg-green-900/30 rounded-full flex items-center justify-center shrink-0">
                                        <FaCheckCircle className="text-green-500 text-sm" />
                                    </div>
                                    <span className="text-gray-700 dark:text-gray-300 font-medium">{highlight}</span>
                                </div>
                            ))}
                        </div>

                        {/* Stats Row */}
                        <div className="flex flex-wrap gap-8 mb-8 pb-8 border-b border-gray-200 dark:border-gray-700">
                            <div>
                                <div className="text-3xl font-bold text-blue-600 dark:text-blue-400">100K+</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">{t('home.about.customers')}</div>
                            </div>
                            <div>
                                <div className="text-3xl font-bold text-purple-600 dark:text-purple-400">50+</div>
                                <div className="text-sm text-gray-600 dark:text-gray-400">{t('home.about.hotels')}</div>
                            </div>
                            <div className="flex items-center gap-2">
                                <FaUsers className="text-2xl text-green-500" />
                                <div>
                                    <div className="font-bold text-gray-900 dark:text-white">4.9/5</div>
                                    <div className="text-sm text-gray-500">Rating</div>
                                </div>
                            </div>
                        </div>

                        {/* CTA */}
                        <div className="flex flex-col sm:flex-row gap-4">
                            <Link to="/about">
                                <Button
                                    type="primary"
                                    size="large"
                                    className="h-12 px-8 font-semibold rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-none"
                                >
                                    {t('home.about.learnMore')}
                                    <FaArrowRight className="ml-2" />
                                </Button>
                            </Link>
                            <Button
                                size="large"
                                onClick={scrollToContact}
                                className="h-12 px-8 font-semibold rounded-xl"
                            >
                                {t('home.about.contactUs')}
                            </Button>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default AboutSection
