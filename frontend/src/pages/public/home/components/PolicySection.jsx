import React from 'react'
import { Typography } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    FaShieldAlt,
    FaLock,
    FaFileContract,
    FaHandHoldingUsd
} from 'react-icons/fa'

const { Title, Paragraph } = Typography

const PolicySection = () => {
    const { t } = useTranslation()

    const policies = [
        {
            icon: FaShieldAlt,
            title: t('home.policy.security.title'),
            description: t('home.policy.security.description'),
            color: 'from-blue-500 to-cyan-500',
            bgColor: 'bg-blue-50 dark:bg-blue-900/20'
        },
        {
            icon: FaLock,
            title: t('home.policy.privacy.title'),
            description: t('home.policy.privacy.description'),
            color: 'from-green-500 to-emerald-500',
            bgColor: 'bg-green-50 dark:bg-green-900/20'
        },
        {
            icon: FaFileContract,
            title: t('home.policy.terms.title'),
            description: t('home.policy.terms.description'),
            color: 'from-purple-500 to-indigo-500',
            bgColor: 'bg-purple-50 dark:bg-purple-900/20'
        },
        {
            icon: FaHandHoldingUsd,
            title: t('home.policy.guarantee.title'),
            description: t('home.policy.guarantee.description'),
            color: 'from-amber-500 to-orange-500',
            bgColor: 'bg-amber-50 dark:bg-amber-900/20'
        }
    ]

    const certifications = [
        { name: 'ISO 27001', description: 'Security Management' },
        { name: 'GDPR', description: 'Privacy Compliance' },
        { name: 'PCI DSS', description: 'Payment Security' },
        { name: 'SSL', description: 'Secured' }
    ]

    return (
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-green-100 dark:bg-green-900/30 text-green-600 dark:text-green-400 rounded-full text-sm font-semibold mb-4">
                        {t('home.policy.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('home.policy.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('home.policy.subtitle')}
                    </Paragraph>
                </div>

                {/* Policies Grid */}
                <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6 mb-12">
                    {policies.map((policy, index) => (
                        <div
                            key={index}
                            className={`group ${policy.bgColor} rounded-2xl p-6 hover:shadow-xl hover:-translate-y-2 transition-all duration-300`}
                        >
                            <div className={`inline-flex items-center justify-center w-14 h-14 rounded-xl bg-linear-to-br ${policy.color} text-white mb-4 group-hover:scale-110 transition-transform`}>
                                <policy.icon className="text-2xl" />
                            </div>
                            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2">
                                {policy.title}
                            </h3>
                            <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                                {policy.description}
                            </p>
                        </div>
                    ))}
                </div>

                {/* Certifications Banner */}
                <div className="bg-white dark:bg-gray-800 rounded-2xl p-8 shadow-lg">
                    <div className="text-center mb-8">
                        <Title level={4} className="text-xl! font-bold! text-gray-900! dark:text-white! mb-2!">
                            {t('home.policy.certTitle')}
                        </Title>
                        <Paragraph className="text-gray-600 dark:text-gray-400">
                            {t('home.policy.certDescription')}
                        </Paragraph>
                    </div>
                    <div className="flex flex-wrap justify-center gap-6">
                        {certifications.map((cert, index) => (
                            <div
                                key={index}
                                className="flex items-center gap-3 bg-gray-50 dark:bg-gray-900 px-6 py-4 rounded-xl hover:shadow-md transition-shadow"
                            >
                                <div className="w-10 h-10 bg-linear-to-br from-blue-500 to-indigo-500 rounded-lg flex items-center justify-center text-white text-xs font-bold">
                                    {cert.name.split(' ')[0]}
                                </div>
                                <div>
                                    <div className="font-bold text-gray-900 dark:text-white text-sm">{cert.name}</div>
                                    <div className="text-xs text-gray-500 dark:text-gray-400">{cert.description}</div>
                                </div>
                            </div>
                        ))}
                    </div>
                </div>
            </div>
        </section>
    )
}

export default PolicySection
