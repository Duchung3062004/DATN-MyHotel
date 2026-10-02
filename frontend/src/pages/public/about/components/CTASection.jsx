import React from 'react'
import { useTranslation } from 'react-i18next'
import { Link } from 'react-router-dom'
import { Button } from 'antd'
import { FaArrowRight, FaPhoneAlt } from 'react-icons/fa'

const CTASection = () => {
    const { t } = useTranslation()

    return (
        <section className="relative py-24 overflow-hidden">
            {/* Background */}
            <div
                className="absolute inset-0 bg-cover bg-center"
                style={{ backgroundImage: "url('https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=1920')" }}
            ></div>
            <div className="absolute inset-0 bg-linear-to-r from-blue-900/95 via-indigo-900/90 to-purple-900/95"></div>

            {/* Animated shapes */}
            <div className="absolute top-10 left-10 w-72 h-72 bg-blue-500/20 rounded-full blur-3xl animate-pulse"></div>
            <div className="absolute bottom-10 right-10 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl animate-pulse" style={{ animationDelay: '1.5s' }}></div>

            <div className="container mx-auto px-4 relative z-10">
                <div className="max-w-4xl mx-auto text-center text-white">
                    <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6 leading-tight">
                        {t('public.about.cta.title')}
                    </h2>
                    <p className="text-xl text-blue-200 mb-10 max-w-2xl mx-auto">
                        {t('public.about.cta.subtitle')}
                    </p>
                    <div className="flex flex-col sm:flex-row gap-4 justify-center">
                        <Link to="/rooms">
                            <Button
                                type="primary"
                                size="large"
                                className="h-14 px-8 text-lg font-semibold bg-white! text-blue-600! hover:bg-gray-100! border-none! rounded-xl! shadow-lg hover:shadow-xl transition-all duration-300"
                            >
                                {t('public.about.cta.explore')}
                                <FaArrowRight className="ml-2" />
                            </Button>
                        </Link>
                        <Link to="/contact">
                            <Button
                                size="large"
                                className="h-14 px-8 text-lg font-semibold bg-transparent! text-white! border-2! border-white! hover:bg-white/10! rounded-xl! transition-all duration-300"
                            >
                                <FaPhoneAlt className="mr-2" />
                                {t('public.about.cta.contact')}
                            </Button>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default CTASection
