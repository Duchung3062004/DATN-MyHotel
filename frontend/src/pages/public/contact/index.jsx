import React, { useState } from 'react'
import { useTranslation } from 'react-i18next'
import { Form, Input, Button, Typography, Collapse, message } from 'antd'
import { motion as Motion } from 'framer-motion'
import PageMeta from '@components/ui/PageMeta'
import {
    FaPhone,
    FaEnvelope,
    FaMapMarkerAlt,
    FaClock,
    FaPaperPlane,
    FaFacebook,
    FaTwitter,
    FaInstagram,
    FaLinkedin,
    FaQuestionCircle,
    FaHeadset,
    FaComments
} from 'react-icons/fa'
import { MdSupportAgent, MdEmail, MdLocationOn } from 'react-icons/md'

const { Title, Paragraph, Text } = Typography
const { Panel } = Collapse

const Contact = () => {
    const { t } = useTranslation()
    const [form] = Form.useForm()
    const [loading, setLoading] = useState(false)

    const contactInfo = [
        {
            icon: FaPhone,
            title: t('public.contactPage.info.phone.title'),
            content: '+84 123 456 789',
            description: t('public.contactPage.info.phone.description'),
            color: 'from-blue-500 to-indigo-500',
            action: 'tel:+84123456789'
        },
        {
            icon: FaEnvelope,
            title: t('public.contactPage.info.email.title'),
            content: 'contact@myhotel.com',
            description: t('public.contactPage.info.email.description'),
            color: 'from-emerald-500 to-teal-500',
            action: 'mailto:contact@myhotel.com'
        },
        {
            icon: FaMapMarkerAlt,
            title: t('public.contactPage.info.address.title'),
            content: '123 Nguyễn Huệ, Q.1, TP.HCM',
            description: t('public.contactPage.info.address.description'),
            color: 'from-rose-500 to-pink-500',
            action: 'https://maps.google.com'
        },
        {
            icon: FaClock,
            title: t('public.contactPage.info.hours.title'),
            content: t('public.contactPage.info.hours.content'),
            description: t('public.contactPage.info.hours.description'),
            color: 'from-amber-500 to-orange-500',
            action: null
        }
    ]

    const faqs = [
        {
            question: t('public.contactPage.faq.q1'),
            answer: t('public.contactPage.faq.a1')
        },
        {
            question: t('public.contactPage.faq.q2'),
            answer: t('public.contactPage.faq.a2')
        },
        {
            question: t('public.contactPage.faq.q3'),
            answer: t('public.contactPage.faq.a3')
        },
        {
            question: t('public.contactPage.faq.q4'),
            answer: t('public.contactPage.faq.a4')
        }
    ]

    const socialLinks = [
        { icon: FaFacebook, url: '#', label: 'Facebook', color: 'hover:bg-blue-600' },
        { icon: FaTwitter, url: '#', label: 'Twitter', color: 'hover:bg-sky-500' },
        { icon: FaInstagram, url: '#', label: 'Instagram', color: 'hover:bg-pink-600' },
        { icon: FaLinkedin, url: '#', label: 'LinkedIn', color: 'hover:bg-blue-700' }
    ]

    const onFinish = async (values) => {
        setLoading(true)
        // Simulate API call
        await new Promise(resolve => setTimeout(resolve, 1500))
        console.log('Contact form:', values)
        message.success(t('public.contactPage.successMessage'))
        form.resetFields()
        setLoading(false)
    }

    return (
        <>
            <PageMeta title={t('public.contactPage.title')} description={t('public.contactPage.description')} />

            {/* Hero Section */}
            <section className="relative min-h-[50vh] flex items-center overflow-hidden">
                <div className="absolute inset-0 bg-linear-to-br from-emerald-600 via-teal-600 to-cyan-700"></div>
                <div className="absolute inset-0 bg-[url('https://images.unsplash.com/photo-1423666639041-f56000c27a9a?w=1920')] bg-cover bg-center opacity-20"></div>
                <div className="absolute inset-0 bg-linear-to-t from-black/50 to-transparent"></div>

                {/* Animated shapes */}
                <div className="absolute top-20 right-10 w-72 h-72 bg-white/10 rounded-full blur-3xl animate-pulse"></div>
                <div className="absolute bottom-20 left-10 w-64 h-64 bg-teal-500/20 rounded-full blur-3xl animate-pulse delay-700"></div>

                <div className="container mx-auto px-4 relative z-10">
                    <Motion.div
                        initial={{ opacity: 0, y: 30 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.8 }}
                        className="max-w-3xl mx-auto text-center text-white"
                    >
                        <Motion.div
                            initial={{ scale: 0 }}
                            animate={{ scale: 1 }}
                            transition={{ delay: 0.2, type: 'spring' }}
                            className="inline-flex items-center gap-2 bg-white/20 backdrop-blur-sm px-4 py-2 rounded-full mb-6"
                        >
                            <FaHeadset className="text-green-400" />
                            <span className="text-sm font-medium">{t('public.contactPage.hero.badge')}</span>
                        </Motion.div>

                        <Title level={1} className="text-white! text-4xl! md:text-5xl! font-bold! mb-6! leading-tight!">
                            {t('public.contactPage.hero.title')}
                        </Title>

                        <Paragraph className="text-xl text-emerald-100 mb-8">
                            {t('public.contactPage.hero.subtitle')}
                        </Paragraph>

                        <div className="flex flex-wrap justify-center gap-4">
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                                <MdSupportAgent className="text-green-400 text-xl" />
                                <span className="text-sm">{t('public.contactPage.hero.support247')}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                                <MdEmail className="text-green-400 text-xl" />
                                <span className="text-sm">{t('public.contactPage.hero.fastResponse')}</span>
                            </div>
                            <div className="flex items-center gap-2 bg-white/10 backdrop-blur-sm px-4 py-2 rounded-full">
                                <MdLocationOn className="text-green-400 text-xl" />
                                <span className="text-sm">{t('public.contactPage.hero.nationwide')}</span>
                            </div>
                        </div>
                    </Motion.div>
                </div>

                {/* Wave divider */}
                <div className="absolute bottom-0 left-0 right-0">
                    <svg viewBox="0 0 1440 120" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M0 120L60 105C120 90 240 60 360 45C480 30 600 30 720 37.5C840 45 960 60 1080 67.5C1200 75 1320 75 1380 75L1440 75V120H1380C1320 120 1200 120 1080 120C960 120 840 120 720 120C600 120 480 120 360 120C240 120 120 120 60 120H0Z" className="fill-gray-50 dark:fill-gray-900" />
                    </svg>
                </div>
            </section>

            {/* Contact Info Cards */}
            <section className="py-16 bg-gray-50 dark:bg-gray-900">
                <div className="container mx-auto px-4">
                    <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
                        {contactInfo.map((info, index) => (
                            <Motion.div
                                key={index}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true }}
                                transition={{ delay: index * 0.1 }}
                            >
                                <a
                                    href={info.action || '#'}
                                    className="block h-full"
                                    onClick={!info.action ? (e) => e.preventDefault() : undefined}
                                >
                                    <div className="bg-white dark:bg-gray-800 rounded-2xl p-6 shadow-lg hover:shadow-xl transition-all duration-300 h-full group cursor-pointer border border-gray-100 dark:border-gray-700">
                                        <div className={`inline-flex items-center justify-center w-14 h-14 rounded-2xl bg-linear-to-br ${info.color} text-white mb-4 group-hover:scale-110 transition-transform duration-300`}>
                                            <info.icon className="text-2xl" />
                                        </div>
                                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                            {info.title}
                                        </h3>
                                        <p className="text-blue-600 dark:text-blue-400 font-medium mb-1">
                                            {info.content}
                                        </p>
                                        <p className="text-sm text-gray-500 dark:text-gray-400">
                                            {info.description}
                                        </p>
                                    </div>
                                </a>
                            </Motion.div>
                        ))}
                    </div>
                </div>
            </section>

            {/* Contact Form & Map Section */}
            <section className="py-20 bg-white dark:bg-gray-800">
                <div className="container mx-auto px-4">
                    <div className="grid lg:grid-cols-2 gap-12">
                        {/* Contact Form */}
                        <Motion.div
                            initial={{ opacity: 0, x: -30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                        >
                            <div className="bg-gray-50 dark:bg-gray-900 rounded-3xl p-8 shadow-xl">
                                <div className="flex items-center gap-3 mb-6">
                                    <div className="w-12 h-12 bg-linear-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center text-white">
                                        <FaComments className="text-xl" />
                                    </div>
                                    <div>
                                        <Title level={3} className="text-gray-900! dark:text-white! mb-0!">
                                            {t('public.contactPage.form.title')}
                                        </Title>
                                        <Text className="text-gray-500 dark:text-gray-400">
                                            {t('public.contactPage.form.subtitle')}
                                        </Text>
                                    </div>
                                </div>

                                <Form
                                    form={form}
                                    layout="vertical"
                                    onFinish={onFinish}
                                    className="space-y-4"
                                >
                                    <div className="grid md:grid-cols-2 gap-4">
                                        <Form.Item
                                            name="name"
                                            label={<span className="text-gray-700 dark:text-gray-300">{t('public.contactPage.form.name')}</span>}
                                            rules={[{ required: true, message: t('public.contactPage.form.nameRequired') }]}
                                        >
                                            <Input
                                                size="large"
                                                placeholder={t('public.contactPage.form.namePlaceholder')}
                                                className="rounded-xl"
                                            />
                                        </Form.Item>
                                        <Form.Item
                                            name="phone"
                                            label={<span className="text-gray-700 dark:text-gray-300">{t('public.contactPage.form.phone')}</span>}
                                            rules={[{ required: true, message: t('public.contactPage.form.phoneRequired') }]}
                                        >
                                            <Input
                                                size="large"
                                                placeholder={t('public.contactPage.form.phonePlaceholder')}
                                                className="rounded-xl"
                                            />
                                        </Form.Item>
                                    </div>

                                    <Form.Item
                                        name="email"
                                        label={<span className="text-gray-700 dark:text-gray-300">{t('public.contactPage.form.email')}</span>}
                                        rules={[
                                            { required: true, message: t('public.contactPage.form.emailRequired') },
                                            { type: 'email', message: t('public.contactPage.form.emailInvalid') }
                                        ]}
                                    >
                                        <Input
                                            size="large"
                                            placeholder={t('public.contactPage.form.emailPlaceholder')}
                                            className="rounded-xl"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="subject"
                                        label={<span className="text-gray-700 dark:text-gray-300">{t('public.contactPage.form.subject')}</span>}
                                    >
                                        <Input
                                            size="large"
                                            placeholder={t('public.contactPage.form.subjectPlaceholder')}
                                            className="rounded-xl"
                                        />
                                    </Form.Item>

                                    <Form.Item
                                        name="message"
                                        label={<span className="text-gray-700 dark:text-gray-300">{t('public.contactPage.form.message')}</span>}
                                        rules={[{ required: true, message: t('public.contactPage.form.messageRequired') }]}
                                    >
                                        <Input.TextArea
                                            rows={4}
                                            placeholder={t('public.contactPage.form.messagePlaceholder')}
                                            className="rounded-xl"
                                        />
                                    </Form.Item>

                                    <Form.Item className="mb-0">
                                        <Button
                                            type="primary"
                                            htmlType="submit"
                                            size="large"
                                            loading={loading}
                                            icon={<FaPaperPlane />}
                                            className="w-full h-14 rounded-xl bg-linear-to-r from-emerald-500 to-teal-500 border-0 text-lg font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
                                        >
                                            {t('public.contactPage.form.submit')}
                                        </Button>
                                    </Form.Item>
                                </Form>
                            </div>
                        </Motion.div>

                        {/* Map & Social */}
                        <Motion.div
                            initial={{ opacity: 0, x: 30 }}
                            whileInView={{ opacity: 1, x: 0 }}
                            viewport={{ once: true }}
                            transition={{ duration: 0.6 }}
                            className="space-y-8"
                        >
                            {/* Map */}
                            <div className="rounded-3xl overflow-hidden shadow-xl h-[300px] relative">
                                <iframe
                                    src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.4241674197956!2d106.70142!3d10.7769!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zMTDCsDQ2JzM2LjgiTiAxMDbCsDQyJzA1LjEiRQ!5e0!3m2!1sen!2s!4v1620000000000!5m2!1sen!2s"
                                    width="100%"
                                    height="100%"
                                    style={{ border: 0 }}
                                    allowFullScreen
                                    loading="lazy"
                                    referrerPolicy="no-referrer-when-downgrade"
                                    title="Office Location"
                                ></iframe>
                                <div className="absolute bottom-4 left-4 right-4">
                                    <div className="bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm rounded-xl p-4 shadow-lg">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-rose-500 rounded-lg flex items-center justify-center text-white">
                                                <FaMapMarkerAlt />
                                            </div>
                                            <div>
                                                <div className="font-semibold text-gray-900 dark:text-white">
                                                    {t('public.contactPage.map.title')}
                                                </div>
                                                <div className="text-sm text-gray-600 dark:text-gray-400">
                                                    123 Nguyễn Huệ, Quận 1, TP.HCM
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>
                            </div>

                            {/* Social Media */}
                            <div className="bg-gray-50 dark:bg-gray-900 rounded-3xl p-6">
                                <Title level={4} className="text-gray-900! dark:text-white! mb-4!">
                                    {t('public.contactPage.social.title')}
                                </Title>
                                <Paragraph className="text-gray-600 dark:text-gray-400 mb-4">
                                    {t('public.contactPage.social.subtitle')}
                                </Paragraph>
                                <div className="flex gap-3">
                                    {socialLinks.map((social, index) => (
                                        <a
                                            key={index}
                                            href={social.url}
                                            target="_blank"
                                            rel="noopener noreferrer"
                                            className={`w-12 h-12 bg-gray-200 dark:bg-gray-700 rounded-xl flex items-center justify-center text-gray-600 dark:text-gray-400 ${social.color} hover:text-white transition-all duration-300`}
                                            aria-label={social.label}
                                        >
                                            <social.icon className="text-xl" />
                                        </a>
                                    ))}
                                </div>
                            </div>

                            {/* Quick Stats */}
                            <div className="grid grid-cols-3 gap-4">
                                <div className="bg-blue-50 dark:bg-blue-900/20 rounded-2xl p-4 text-center">
                                    <div className="text-2xl font-bold text-blue-600 dark:text-blue-400">&lt;1h</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">{t('public.contactPage.stats.responseTime')}</div>
                                </div>
                                <div className="bg-emerald-50 dark:bg-emerald-900/20 rounded-2xl p-4 text-center">
                                    <div className="text-2xl font-bold text-emerald-600 dark:text-emerald-400">24/7</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">{t('public.contactPage.stats.availability')}</div>
                                </div>
                                <div className="bg-purple-50 dark:bg-purple-900/20 rounded-2xl p-4 text-center">
                                    <div className="text-2xl font-bold text-purple-600 dark:text-purple-400">98%</div>
                                    <div className="text-sm text-gray-600 dark:text-gray-400">{t('public.contactPage.stats.satisfaction')}</div>
                                </div>
                            </div>
                        </Motion.div>
                    </div>
                </div>
            </section>

            {/* FAQ Section */}
            <section className="py-20 bg-gray-50 dark:bg-gray-900">
                <div className="container mx-auto px-4">
                    <Motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center mb-12"
                    >
                        <div className="inline-flex items-center gap-2 bg-amber-100 dark:bg-amber-900/30 px-4 py-2 rounded-full mb-4">
                            <FaQuestionCircle className="text-amber-600 dark:text-amber-400" />
                            <span className="text-sm font-medium text-amber-600 dark:text-amber-400">
                                {t('public.contactPage.faq.badge')}
                            </span>
                        </div>
                        <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                            {t('public.contactPage.faq.title')}
                        </Title>
                        <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                            {t('public.contactPage.faq.subtitle')}
                        </Paragraph>
                    </Motion.div>

                    <div className="max-w-3xl mx-auto">
                        <Collapse
                            accordion
                            bordered={false}
                            className="bg-transparent"
                            expandIconPosition="end"
                        >
                            {faqs.map((faq, index) => (
                                <Panel
                                    key={index}
                                    header={
                                        <span className="text-lg font-medium text-gray-900 dark:text-white">
                                            {faq.question}
                                        </span>
                                    }
                                    className="mb-4 bg-white dark:bg-gray-800 rounded-2xl! overflow-hidden border-0! shadow-md"
                                >
                                    <Paragraph className="text-gray-600 dark:text-gray-400 mb-0">
                                        {faq.answer}
                                    </Paragraph>
                                </Panel>
                            ))}
                        </Collapse>
                    </div>
                </div>
            </section>

            {/* CTA Section */}
            <section className="py-16 bg-linear-to-r from-emerald-600 to-teal-600">
                <div className="container mx-auto px-4">
                    <Motion.div
                        initial={{ opacity: 0, y: 20 }}
                        whileInView={{ opacity: 1, y: 0 }}
                        viewport={{ once: true }}
                        className="text-center text-white"
                    >
                        <Title level={3} className="text-white! text-2xl! md:text-3xl! font-bold! mb-4!">
                            {t('public.contactPage.cta.title')}
                        </Title>
                        <Paragraph className="text-emerald-100 mb-6 max-w-xl mx-auto">
                            {t('public.contactPage.cta.subtitle')}
                        </Paragraph>
                        <div className="flex flex-wrap justify-center gap-4">
                            <a
                                href="tel:+84123456789"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-white text-emerald-600 font-semibold rounded-xl hover:bg-emerald-50 transition-all duration-300"
                            >
                                <FaPhone />
                                {t('public.contactPage.cta.callNow')}
                            </a>
                            <a
                                href="mailto:contact@myhotel.com"
                                className="inline-flex items-center gap-2 px-6 py-3 bg-transparent border-2 border-white text-white font-semibold rounded-xl hover:bg-white/10 transition-all duration-300"
                            >
                                <FaEnvelope />
                                {t('public.contactPage.cta.sendEmail')}
                            </a>
                        </div>
                    </Motion.div>
                </div>
            </section>
        </>
    )
}

export default Contact
