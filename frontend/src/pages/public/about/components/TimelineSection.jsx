import React from 'react'
import { useTranslation } from 'react-i18next'
import { Typography, Timeline } from 'antd'
import { FaRocket, FaTrophy, FaLightbulb } from 'react-icons/fa'
import { BsGraphUpArrow, BsStarFill } from 'react-icons/bs'

const { Title, Paragraph } = Typography

const TimelineSection = () => {
    const { t } = useTranslation()

    const timelineItems = [
        {
            year: '2015',
            icon: FaRocket,
            color: 'bg-blue-500',
            title: t('public.about.timeline.founding.title'),
            description: t('public.about.timeline.founding.description')
        },
        {
            year: '2017',
            icon: BsGraphUpArrow,
            color: 'bg-green-500',
            title: t('public.about.timeline.expansion.title'),
            description: t('public.about.timeline.expansion.description')
        },
        {
            year: '2019',
            icon: FaTrophy,
            color: 'bg-yellow-500',
            title: t('public.about.timeline.award.title'),
            description: t('public.about.timeline.award.description')
        },
        {
            year: '2021',
            icon: FaLightbulb,
            color: 'bg-purple-500',
            title: t('public.about.timeline.innovation.title'),
            description: t('public.about.timeline.innovation.description')
        },
        {
            year: '2024',
            icon: BsStarFill,
            color: 'bg-pink-500',
            title: t('public.about.timeline.milestone.title'),
            description: t('public.about.timeline.milestone.description')
        }
    ]

    return (
        <section className="py-20 bg-white dark:bg-gray-800">
            <div className="container mx-auto px-4">
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-600 dark:text-indigo-400 rounded-full text-sm font-semibold mb-4">
                        {t('public.about.timeline.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('public.about.timeline.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('public.about.timeline.subtitle')}
                    </Paragraph>
                </div>

                <div className="max-w-3xl mx-auto">
                    <Timeline mode="alternate">
                        {timelineItems.map((item, index) => (
                            <Timeline.Item
                                key={index}
                                dot={
                                    <div className={`w-12 h-12 ${item.color} rounded-full flex items-center justify-center shadow-lg`}>
                                        <item.icon className="text-white text-lg" />
                                    </div>
                                }
                            >
                                <div className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 shadow-md hover:shadow-xl transition-shadow duration-300">
                                    <div className="text-sm font-bold text-blue-600 dark:text-blue-400 mb-2">{item.year}</div>
                                    <h4 className="text-lg font-bold text-gray-900 dark:text-white mb-2">{item.title}</h4>
                                    <p className="text-gray-600 dark:text-gray-400">{item.description}</p>
                                </div>
                            </Timeline.Item>
                        ))}
                    </Timeline>
                </div>
            </div>
        </section>
    )
}

export default TimelineSection
