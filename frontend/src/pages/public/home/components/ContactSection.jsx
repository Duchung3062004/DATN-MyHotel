import React from 'react'
import { Typography, Form, Input, Button, message } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    FaPhone,
    FaEnvelope,
    FaMapMarkerAlt,
    FaClock,
    FaFacebook,
    FaInstagram,
    FaTwitter,
    FaLinkedin
} from 'react-icons/fa'

const { Title, Paragraph } = Typography
const { TextArea } = Input

const ContactSection = () => {
    const { t } = useTranslation()
    const [form] = Form.useForm()

    const handleSubmit = (values) => {
        console.log('Contact form submitted:', values)
        message.success(t('home.contact.successMessage'))
        form.resetFields()
    }

    const contactInfo = [
        {
            icon: FaPhone,
            title: t('home.contact.phone'),
            value: '+84 123 456 789',
            color: 'from-blue-500 to-cyan-500'
        },
        {
            icon: FaEnvelope,
            title: t('home.contact.email'),
            value: 'info@myhotel.com',
            color: 'from-purple-500 to-pink-500'
        },
        {
            icon: FaMapMarkerAlt,
            title: t('home.contact.address'),
            value: '123 Nguyễn Huệ, Quận 1, TP.HCM',
            color: 'from-green-500 to-emerald-500'
        },
        {
            icon: FaClock,
            title: t('home.contact.hours'),
            value: '24/7',
            color: 'from-amber-500 to-orange-500'
        }
    ]

    const socialLinks = [
        { icon: FaFacebook, url: '#', color: 'hover:text-blue-600' },
        { icon: FaInstagram, url: '#', color: 'hover:text-pink-500' },
        { icon: FaTwitter, url: '#', color: 'hover:text-sky-500' },
        { icon: FaLinkedin, url: '#', color: 'hover:text-blue-700' }
    ]

    return (
        <section className="py-20 bg-white dark:bg-gray-800">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-sm font-semibold mb-4">
                        {t('home.contact.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('home.contact.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('home.contact.subtitle')}
                    </Paragraph>
                </div>

                <div className="grid lg:grid-cols-2 gap-12">
                    {/* Left - Contact Info */}
                    <div>
                        {/* Contact Cards */}
                        <div className="grid sm:grid-cols-2 gap-4 mb-8">
                            {contactInfo.map((info, index) => (
                                <div
                                    key={index}
                                    className="bg-gray-50 dark:bg-gray-900 rounded-2xl p-5 hover:shadow-lg transition-shadow"
                                >
                                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-xl bg-linear-to-br ${info.color} text-white mb-3`}>
                                        <info.icon className="text-xl" />
                                    </div>
                                    <h3 className="font-bold text-gray-900 dark:text-white mb-1">{info.title}</h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400">{info.value}</p>
                                </div>
                            ))}
                        </div>

                        {/* Social Links */}
                        <div className="mb-8">
                            <h3 className="font-bold text-gray-900 dark:text-white mb-4">{t('home.contact.followUs')}</h3>
                            <div className="flex gap-3">
                                {socialLinks.map((social, index) => (
                                    <a
                                        key={index}
                                        href={social.url}
                                        className={`w-12 h-12 bg-gray-100 dark:bg-gray-900 rounded-xl flex items-center justify-center text-gray-600 dark:text-gray-400 ${social.color} transition-colors`}
                                    >
                                        <social.icon className="text-xl" />
                                    </a>
                                ))}
                            </div>
                        </div>

                        {/* Map Preview */}
                        <div className="rounded-2xl overflow-hidden shadow-lg">
                            <iframe
                                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3919.4241674197!2d106.69901007503115!3d10.778789359230955!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x31752f38f9ed887b%3A0x14aded5703768989!2zTmd1eeG7hW4gSHXhu4csIELhur9uIE5naMOpLCBRdeG6rW4gMSwgVGjDoG5oIHBo4buRIEjhu5MgQ2jDrSBNaW5oLCBWaeG7h3QgTmFt!5e0!3m2!1svi!2s!4v1706177600000!5m2!1svi!2s"
                                width="100%"
                                height="200"
                                style={{ border: 0 }}
                                allowFullScreen=""
                                loading="lazy"
                                referrerPolicy="no-referrer-when-downgrade"
                                title="Office Location"
                            ></iframe>
                        </div>
                    </div>

                    {/* Right - Contact Form */}
                    <div className="bg-gray-50 dark:bg-gray-900 rounded-3xl p-8">
                        <Title level={4} className="text-xl! font-bold! text-gray-900! dark:text-white! mb-6!">
                            {t('home.contact.formTitle')}
                        </Title>

                        <Form
                            form={form}
                            layout="vertical"
                            onFinish={handleSubmit}
                            className="space-y-4"
                        >
                            <Form.Item
                                name="name"
                                label={<span className="text-gray-700 dark:text-gray-300 font-medium">{t('home.contact.name')}</span>}
                                rules={[{ required: true, message: t('home.contact.nameRequired') }]}
                            >
                                <Input
                                    placeholder={t('home.contact.namePlaceholder')}
                                    className="h-12 rounded-xl"
                                />
                            </Form.Item>

                            <div className="grid sm:grid-cols-2 gap-4">
                                <Form.Item
                                    name="email"
                                    label={<span className="text-gray-700 dark:text-gray-300 font-medium">{t('home.contact.email')}</span>}
                                    rules={[
                                        { required: true, message: t('home.contact.emailRequired') },
                                        { type: 'email', message: t('home.contact.emailInvalid') }
                                    ]}
                                >
                                    <Input
                                        placeholder={t('home.contact.emailPlaceholder')}
                                        className="h-12 rounded-xl"
                                    />
                                </Form.Item>

                                <Form.Item
                                    name="phone"
                                    label={<span className="text-gray-700 dark:text-gray-300 font-medium">{t('home.contact.phone')}</span>}
                                >
                                    <Input
                                        placeholder={t('home.contact.phonePlaceholder')}
                                        className="h-12 rounded-xl"
                                    />
                                </Form.Item>
                            </div>

                            <Form.Item
                                name="message"
                                label={<span className="text-gray-700 dark:text-gray-300 font-medium">{t('home.contact.message')}</span>}
                                rules={[{ required: true, message: t('home.contact.messageRequired') }]}
                            >
                                <TextArea
                                    rows={4}
                                    placeholder={t('home.contact.messagePlaceholder')}
                                    className="rounded-xl"
                                />
                            </Form.Item>

                            <Button
                                type="primary"
                                htmlType="submit"
                                size="large"
                                className="w-full h-14 text-lg font-semibold rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-none"
                            >
                                {t('home.contact.submit')}
                            </Button>
                        </Form>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default ContactSection
