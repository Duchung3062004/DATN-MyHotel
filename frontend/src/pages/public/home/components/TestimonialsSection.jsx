import React from 'react'
import { Typography, Avatar, Rate } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    FaStar,
    FaUsers,
    FaThumbsUp,
    FaQuoteLeft
} from 'react-icons/fa'
import { MdVerified, MdSecurity, MdLocalOffer } from 'react-icons/md'

const { Title, Paragraph } = Typography

const TestimonialsSection = () => {
    const { t } = useTranslation()

    const testimonials = [
        {
            id: 1,
            name: 'Nguyễn Văn A',
            role: t('home.testimonials.role1'),
            avatar: 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=150',
            quote: t('home.testimonials.quote1'),
            rating: 5
        },
        {
            id: 2,
            name: 'Trần Thị B',
            role: t('home.testimonials.role2'),
            avatar: 'https://images.unsplash.com/photo-1494790108377-be9c29b29330?w=150',
            quote: t('home.testimonials.quote2'),
            rating: 5
        },
        {
            id: 3,
            name: 'Lê Minh C',
            role: t('home.testimonials.role3'),
            avatar: 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=150',
            quote: t('home.testimonials.quote3'),
            rating: 5
        }
    ]

    const stats = [
        { value: '4.9/5', label: t('home.testimonials.avgRating'), icon: FaStar, color: 'from-yellow-400 to-orange-500' },
        { value: '100K+', label: t('home.testimonials.happyCustomers'), icon: FaUsers, color: 'from-blue-500 to-cyan-500' },
        { value: '98%', label: t('home.testimonials.satisfaction'), icon: FaThumbsUp, color: 'from-green-500 to-emerald-500' }
    ]

    const badges = [
        { icon: MdVerified, text: t('home.testimonials.verified'), color: 'text-blue-500' },
        { icon: MdSecurity, text: t('home.testimonials.secure'), color: 'text-green-500' },
        { icon: MdLocalOffer, text: t('home.testimonials.bestPrice'), color: 'text-purple-500' }
    ]

    return (
        <section className="py-20 bg-white dark:bg-gray-800">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full text-sm font-semibold mb-4">
                        {t('home.testimonials.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('home.testimonials.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('home.testimonials.subtitle')}
                    </Paragraph>
                </div>

                {/* Testimonials Grid */}
                <div className="grid md:grid-cols-3 gap-6 mb-12">
                    {testimonials.map((testimonial) => (
                        <div
                            key={testimonial.id}
                            className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-6 hover:shadow-xl hover:-translate-y-2 transition-all duration-300"
                        >
                            {/* Quote Icon */}
                            <div className="mb-4">
                                <FaQuoteLeft className="text-3xl text-blue-200 dark:text-blue-800" />
                            </div>

                            {/* Quote */}
                            <Paragraph className="text-gray-700 dark:text-gray-300 mb-6 leading-relaxed">
                                "{testimonial.quote}"
                            </Paragraph>

                            {/* Rating */}
                            <div className="mb-4">
                                <Rate disabled defaultValue={testimonial.rating} className="text-yellow-400" />
                            </div>

                            {/* Author */}
                            <div className="flex items-center gap-3">
                                <Avatar
                                    src={testimonial.avatar}
                                    size={50}
                                    className="border-2 border-blue-500"
                                />
                                <div>
                                    <div className="font-bold text-gray-900 dark:text-white">{testimonial.name}</div>
                                    <div className="text-sm text-gray-500 dark:text-gray-400">{testimonial.role}</div>
                                </div>
                            </div>
                        </div>
                    ))}
                </div>

                {/* Stats Banner */}
                <div className="bg-linear-to-r from-blue-600 via-indigo-600 to-purple-600 rounded-2xl p-8 mb-12">
                    <div className="grid md:grid-cols-3 gap-8">
                        {stats.map((stat, index) => (
                            <div key={index} className="text-center text-white">
                                <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-white/20 mb-4`}>
                                    <stat.icon className="text-2xl" />
                                </div>
                                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                                <div className="text-blue-100">{stat.label}</div>
                            </div>
                        ))}
                    </div>
                </div>

                {/* Trust Badges */}
                <div className="flex flex-wrap justify-center gap-6">
                    {badges.map((badge, index) => (
                        <div
                            key={index}
                            className="flex items-center gap-2 bg-gray-50 dark:bg-gray-900 px-6 py-3 rounded-xl"
                        >
                            <badge.icon className={`text-xl ${badge.color}`} />
                            <span className="font-medium text-gray-700 dark:text-gray-300">{badge.text}</span>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default TestimonialsSection
