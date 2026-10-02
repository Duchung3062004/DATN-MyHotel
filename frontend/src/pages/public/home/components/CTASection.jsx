import React from 'react'
import { Button, Typography } from 'antd'
import { Link } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import {
    FaArrowRight,
    FaPhone,
    FaEnvelope
} from 'react-icons/fa'

const { Title, Paragraph } = Typography

const CTASection = () => {
    const { t } = useTranslation()

    const scrollToContact = () => {
        const element = document.getElementById('contact')
        if (element) {
            element.scrollIntoView({ behavior: 'smooth', block: 'start' })
        }
    }

    return (
        <section className="relative py-20 overflow-hidden">
            {/* Background */}
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1920')" }}
            ></div>
            <div className="absolute inset-0 bg-linear-to-r from-blue-900/95 via-indigo-900/90 to-purple-900/95"></div>

            {/* Animated shapes */}
            <div className="absolute top-10 left-10 w-64 h-64 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-80 h-80 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1s' }}></div>

            {/* Content */}
            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-4xl mx-auto text-center text-white">
                    {/* Badge */}
                    <div className="inline-block px-4 py-1.5 bg-white/10 backdrop-blur-sm rounded-full text-sm font-semibold mb-6">
                        {t('home.cta.badge')}
                    </div>

                    {/* Title */}
                    <Title level={2} className="text-3xl! md:text-5xl! font-bold! text-white! mb-6!">
                        {t('home.cta.title')}
                    </Title>

                    {/* Subtitle */}
                    <Paragraph className="text-xl text-blue-100 mb-10 max-w-2xl mx-auto">
                        {t('home.cta.subtitle')}
                    </Paragraph>

                    {/* CTA Buttons */}
                    <div className="flex flex-col sm:flex-row justify-center gap-4 mb-12">
                        <Link to="/rooms">
                            <Button
                                type="primary"
                                size="large"
                                className="h-14 px-10 text-lg font-semibold rounded-xl bg-white! text-blue-600! border-none hover:bg-gray-100! transition-all duration-300"
                            >
                                {t('home.cta.exploreRooms')}
                                <FaArrowRight className="ml-2" />
                            </Button>
                        </Link>
                        <Button
                            size="large"
                            onClick={scrollToContact}
                            className="h-14 px-10 text-lg font-semibold rounded-xl bg-transparent! text-white! border-2! border-white/50! hover:bg-white/10! transition-all duration-300"
                        >
                            {t('home.cta.contactUs')}
                        </Button>
                    </div>

                    {/* Quick Contact */}
                    <div className="flex flex-col sm:flex-row justify-center gap-8 text-blue-100">
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                                <FaPhone />
                            </div>
                            <div className="text-left">
                                <div className="text-xs text-blue-200">{t('home.cta.hotline')}</div>
                                <div className="font-bold text-white">+84 123 456 789</div>
                            </div>
                        </div>
                        <div className="flex items-center justify-center gap-3">
                            <div className="w-10 h-10 bg-white/10 rounded-xl flex items-center justify-center">
                                <FaEnvelope />
                            </div>
                            <div className="text-left">
                                <div className="text-xs text-blue-200">{t('home.cta.email')}</div>
                                <div className="font-bold text-white">info@myhotel.com</div>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default CTASection
