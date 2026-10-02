import React from 'react'
import { useTranslation } from 'react-i18next'
import { Typography } from 'antd'
import { FaCheckCircle, FaTrophy } from 'react-icons/fa'

const { Title, Paragraph } = Typography

const StorySection = () => {
    const { t } = useTranslation()

    const points = [
        t('public.about.story.point1'),
        t('public.about.story.point2'),
        t('public.about.story.point3')
    ]

    return (
        <section className="py-20 bg-white dark:bg-gray-800">
            <div className="container mx-auto px-4">
                <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
                    {/* Content */}
                    <div>
                        <div className="inline-block px-4 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-semibold mb-5">
                            {t('public.about.story.badge')}
                        </div>
                        <Title level={2} className="text-3xl! md:text-4xl! lg:text-5xl! font-bold! text-gray-900! dark:text-white! mb-6! leading-tight!">
                            {t('public.about.story.title')}
                        </Title>
                        <Paragraph className="text-lg text-gray-600 dark:text-gray-400 mb-6 leading-relaxed">
                            {t('public.about.story.paragraph1')}
                        </Paragraph>
                        <Paragraph className="text-lg text-gray-600 dark:text-gray-400 mb-8 leading-relaxed">
                            {t('public.about.story.paragraph2')}
                        </Paragraph>
                        <div className="space-y-4">
                            {points.map((point, index) => (
                                <div key={index} className="flex items-center gap-3">
                                    <div className="w-6 h-6 rounded-full bg-green-500 flex items-center justify-center shrink-0">
                                        <FaCheckCircle className="text-white text-sm" />
                                    </div>
                                    <span className="text-gray-700 dark:text-gray-300 font-medium">{point}</span>
                                </div>
                            ))}
                        </div>
                    </div>

                    {/* Image */}
                    <div className="relative">
                        <div className="relative rounded-3xl overflow-hidden shadow-2xl">
                            <img
                                src="https://images.unsplash.com/photo-1542314831-068cd1dbfeeb?w=800"
                                alt="Hotel lobby"
                                className="w-full h-[450px] object-cover"
                            />
                            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent"></div>

                            {/* Award card */}
                            <div className="absolute bottom-6 left-6 right-6">
                                <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-2xl p-5 shadow-xl">
                                    <div className="flex items-center gap-4">
                                        <div className="w-14 h-14 bg-linear-to-br from-blue-500 to-indigo-600 rounded-xl flex items-center justify-center shadow-lg">
                                            <FaTrophy className="text-white text-2xl" />
                                        </div>
                                        <div>
                                            <div className="font-bold text-gray-900 dark:text-white text-lg">
                                                {t('public.about.story.cardTitle')}
                                            </div>
                                            <div className="text-gray-600 dark:text-gray-400">
                                                {t('public.about.story.cardSubtitle')}
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>
                        </div>

                        {/* Experience badge */}
                        <div className="absolute -top-4 -right-4 md:-top-6 md:-right-6 bg-white dark:bg-gray-700 rounded-2xl shadow-xl p-4 md:p-5 hidden sm:block">
                            <div className="flex items-center gap-3">
                                <div className="w-12 h-12 bg-linear-to-br from-green-500 to-emerald-500 rounded-full flex items-center justify-center">
                                    <FaCheckCircle className="text-white text-xl" />
                                </div>
                                <div>
                                    <div className="font-bold text-2xl text-gray-900 dark:text-white">9+</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">{t('public.about.story.yearsExperience')}</div>
                                </div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default StorySection
