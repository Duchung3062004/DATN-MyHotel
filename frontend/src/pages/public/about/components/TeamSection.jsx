import React from 'react'
import { useTranslation } from 'react-i18next'
import { Typography } from 'antd'
import { FaQuoteLeft } from 'react-icons/fa'

const { Title, Paragraph } = Typography

const TeamSection = () => {
    const { t } = useTranslation()

    const team = [
        {
            name: 'Nguyễn Văn An',
            role: t('public.about.team.ceo'),
            image: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=300&h=300&fit=crop&crop=face',
            quote: t('public.about.team.ceoQuote')
        },
        {
            name: 'Trần Thị Bình',
            role: t('public.about.team.coo'),
            image: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=300&h=300&fit=crop&crop=face',
            quote: t('public.about.team.cooQuote')
        },
        {
            name: 'Lê Minh Châu',
            role: t('public.about.team.cto'),
            image: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=300&h=300&fit=crop&crop=face',
            quote: t('public.about.team.ctoQuote')
        }
    ]

    return (
        <section className="py-20 bg-white dark:bg-gray-800">
            <div className="container mx-auto px-4">
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-cyan-100 dark:bg-cyan-900/30 text-cyan-600 dark:text-cyan-400 rounded-full text-sm font-semibold mb-4">
                        {t('public.about.team.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('public.about.team.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('public.about.team.subtitle')}
                    </Paragraph>
                </div>

                <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
                    {team.map((member, index) => (
                        <div
                            key={index}
                            className="text-center group"
                        >
                            <div className="relative mb-8 inline-block">
                                <div className="w-44 h-44 mx-auto rounded-full overflow-hidden ring-4 ring-gray-100 dark:ring-gray-700 group-hover:ring-blue-500 transition-all duration-500 shadow-xl">
                                    <img
                                        src={member.image}
                                        alt={member.name}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                </div>
                                <div className="absolute -bottom-3 left-1/2 -translate-x-1/2">
                                    <span className="bg-linear-to-r from-blue-600 to-indigo-600 text-white px-4 py-1.5 rounded-full text-sm font-semibold shadow-lg whitespace-nowrap">
                                        {member.role}
                                    </span>
                                </div>
                            </div>
                            <h4 className="text-xl font-bold text-gray-900 dark:text-white mb-3">{member.name}</h4>
                            <div className="relative">
                                <FaQuoteLeft className="absolute -top-2 -left-2 text-blue-200 dark:text-blue-800 text-xl" />
                                <p className="text-gray-600 dark:text-gray-400 italic pl-6">"{member.quote}"</p>
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default TeamSection
