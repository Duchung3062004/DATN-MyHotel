import React from 'react'
import { useTranslation } from 'react-i18next'
import { Typography } from 'antd'
import { FaLightbulb, FaRocket } from 'react-icons/fa'

const { Title } = Typography

const MissionSection = () => {
    const { t } = useTranslation()

    return (
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4">
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-purple-100 dark:bg-purple-900/30 text-purple-600 dark:text-purple-400 rounded-full text-sm font-semibold mb-4">
                        {t('public.about.mission.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('public.about.mission.title')}
                    </Title>
                </div>

                <div className="grid md:grid-cols-2 gap-8">
                    {/* Vision */}
                    <div className="relative group rounded-3xl overflow-hidden h-[400px]">
                        <img
                            src="https://images.unsplash.com/photo-1497366216548-37526070297c?w=800"
                            alt="Vision"
                            className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-linear-to-br from-blue-600/90 via-purple-600/80 to-pink-600/90"></div>
                        <div className="absolute inset-0 p-8 md:p-10 flex flex-col justify-end text-white">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-5">
                                <FaLightbulb className="text-3xl text-yellow-300" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-bold mb-3">{t('public.about.mission.vision.title')}</h3>
                            <p className="text-white/90 text-lg leading-relaxed">{t('public.about.mission.vision.description')}</p>
                        </div>
                    </div>

                    {/* Mission */}
                    <div className="relative group rounded-3xl overflow-hidden h-[400px]">
                        <img
                            src="https://images.unsplash.com/photo-1497366811353-6870744d04b2?w=800"
                            alt="Mission"
                            className="absolute inset-0 w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-700"
                        />
                        <div className="absolute inset-0 bg-linear-to-br from-green-600/90 via-emerald-600/80 to-teal-600/90"></div>
                        <div className="absolute inset-0 p-8 md:p-10 flex flex-col justify-end text-white">
                            <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center mb-5">
                                <FaRocket className="text-3xl text-cyan-300" />
                            </div>
                            <h3 className="text-2xl md:text-3xl font-bold mb-3">{t('public.about.mission.missionCard.title')}</h3>
                            <p className="text-white/90 text-lg leading-relaxed">{t('public.about.mission.missionCard.description')}</p>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default MissionSection
