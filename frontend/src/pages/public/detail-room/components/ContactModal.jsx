import { useTranslation } from 'react-i18next'
import { useSelector } from 'react-redux'
import { Modal, Button, Typography, Row, Col, Card, Divider, } from 'antd'
import { PhoneOutlined, FacebookOutlined, MessageOutlined, WhatsAppOutlined, SendOutlined, ClockCircleOutlined, EnvironmentOutlined, StarOutlined, SafetyOutlined } from '@ant-design/icons'
import { motion as Motion } from 'framer-motion'
import { getTheme } from '@store/slices/uiSlice'

const { Title, Text } = Typography

const ContactModal = ({ open, onClose }) => {
    const { t } = useTranslation()
    const theme = useSelector(getTheme)

    const socialContacts = [
        {
            name: 'Facebook',
            icon: <FacebookOutlined className="text-blue-500 dark:text-white" />,
            url: 'https://www.facebook.com/ocean.dev.2003/',
            color: 'bg-blue-50 hover:bg-blue-100 border-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 dark:border-blue-700'
        },
        {
            name: 'Zalo',
            icon: <MessageOutlined className="text-blue-500 dark:text-white" />,
            url: 'https://zalo.me/',
            color: 'bg-blue-50 hover:bg-blue-100 border-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 dark:border-blue-700'
        },
        {
            name: 'WhatsApp',
            icon: <WhatsAppOutlined className="text-green-600" />,
            url: 'https://wa.me/+84876557737',
            color: 'bg-green-50 hover:bg-green-100 border-green-200 dark:bg-green-900 dark:hover:bg-green-800 dark:border-green-700'
        },
        {
            name: 'Telegram',
            icon: <SendOutlined className="dark:text-blue-50 text-blue-500" />,
            url: 'https://t.me/',
            color: 'bg-blue-50 hover:bg-blue-100 border-blue-200 dark:bg-blue-900 dark:hover:bg-blue-800 dark:border-blue-700'
        }
    ]

    const handleSocial = (url) => {
        window.open(url, '_blank')
    }

    return (
        <>
            <style jsx>{`
                .contact-modal .ant-modal-content {
                    padding: 0 !important;
                }
            `}</style>
            <Modal
                open={open}
                onCancel={onClose}
                footer={null}
                width={1000}
                className={`contact-modal ${theme === 'dark' ? 'dark' : ''}`}
                styles={{
                    body: { padding: 0 },
                    header: {
                        background: theme === 'dark' ? '#1f2937' : 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                        border: 'none',
                        borderRadius: '12px 12px 0 0'
                    }
                }}
                title={
                    <Motion.div
                        initial={{ opacity: 0, y: -20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.5 }}
                        className="text-center py-4"
                    >
                        <div className="flex items-center justify-center gap-3 mb-2">
                            <div className="w-12 h-12 rounded-full bg-white/20 flex items-center justify-center">
                                <PhoneOutlined className="text-2xl text-white" />
                            </div>
                            <Title level={2} className="text-white! mb-0! text-2xl!">
                                {t('unit.contact.title')}
                            </Title>
                        </div>
                        <Text className="text-white/90 text-base">
                            {t('unit.contact.subtitle')}
                        </Text>
                    </Motion.div>
                }
            >
                <div className={`p-8 ${theme === 'dark' ? 'bg-gray-900' : 'bg-gray-50'}`}>
                    <Motion.div
                        initial={{ opacity: 0, y: 20 }}
                        animate={{ opacity: 1, y: 0 }}
                        transition={{ duration: 0.6, delay: 0.2 }}
                        className="space-y-8"
                    >
                        {/* Contact Team */}
                        {/* <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'bg-indigo-600' : 'bg-indigo-100'}`}>
                                    <UserOutlined className={`text-xl ${theme === 'dark' ? 'text-white' : 'text-indigo-600'}`} />
                                </div>
                                <Title level={3} className={`mb-0! ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                                    {t('unit.contact.salesTeam')}
                                </Title>
                            </div>

                            <Row gutter={[24, 24]}>
                                {Object.entries(contactData).map(([key, contact], index) => (
                                    <Col xs={24} md={8} key={key}>
                                        <Motion.div
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ duration: 0.5, delay: 0.3 + index * 0.1 }}
                                            whileHover={{ y: -5 }}
                                        >
                                            <Card
                                                className={`h-full rounded-2xl border-0 shadow-lg hover:shadow-2xl transition-all duration-300 ${theme === 'dark'
                                                    ? 'bg-gray-800 hover:bg-gray-700'
                                                    : 'bg-white hover:bg-gray-50'
                                                    }`}
                                            >
                                                <div className="text-center p-2">
                                                    <div className="relative mb-4">
                                                        <Avatar
                                                            size={80}
                                                            icon={<UserOutlined />}
                                                            className={`${theme === 'dark'
                                                                ? 'bg-gradient-to-br from-indigo-500 to-purple-600'
                                                                : 'bg-gradient-to-br from-blue-500 to-indigo-600'
                                                                }`}
                                                        />
                                                        <div className={`absolute -bottom-2 -right-2 w-8 h-8 rounded-full flex items-center justify-center ${theme === 'dark' ? 'bg-green-600' : 'bg-green-500'
                                                            }`}>
                                                            <CheckCircleOutlined className="text-white text-sm" />
                                                        </div>
                                                    </div>

                                                    <Title level={4} className={`!mb-2 ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                                                        {contact.name}
                                                    </Title>

                                                    <Tag
                                                        color={key === 'salesTeam' ? 'blue' : key === 'propertyManager' ? 'green' : 'orange'}
                                                        className="mb-4 text-xs px-3 py-1"
                                                    >
                                                        {key === 'salesTeam' && t('unit.contact.salesTeam')}
                                                        {key === 'propertyManager' && t('unit.contact.propertyManager')}
                                                        {key === 'customerService' && t('unit.contact.customerService')}
                                                    </Tag>

                                                    <Space direction="vertical" className="w-full mb-4">
                                                        <Button
                                                            type="primary"
                                                            icon={<PhoneOutlined />}
                                                            className="w-full h-12 text-base font-semibold rounded-xl bg-gradient-to-r from-blue-600 to-indigo-600 hover:from-blue-700 hover:to-indigo-700 border-0"
                                                            onClick={() => handleCall(contact.phone)}
                                                        >
                                                            {t('unit.contact.callNow')}
                                                        </Button>
                                                        <Button
                                                            icon={<MailOutlined />}
                                                            className={`w-full h-10 rounded-xl border-2 ${theme === 'dark'
                                                                ? 'border-indigo-500 text-indigo-400 hover:bg-indigo-500/10'
                                                                : 'border-blue-500 text-blue-600 hover:bg-blue-50'
                                                                }`}
                                                            onClick={() => handleEmail(contact.email)}
                                                        >
                                                            {t('unit.contact.sendMessage')}
                                                        </Button>
                                                    </Space>

                                                    <div className={`space-y-3 p-4 rounded-xl ${theme === 'dark' ? 'bg-gray-700' : 'bg-gray-50'
                                                        }`}>
                                                        <div className="flex items-center justify-between">
                                                            <Text className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                                                {t('unit.contact.phone')}:
                                                            </Text>
                                                            <div className="flex items-center gap-2">
                                                                <Text className="text-sm font-mono text-indigo-600 dark:text-indigo-400">
                                                                    {contact.phone}
                                                                </Text>
                                                                <Tooltip title="Copy">
                                                                    <Button
                                                                        type="text"
                                                                        size="small"
                                                                        icon={copiedItem === `${key}-phone` ?
                                                                            <CheckCircleOutlined className="text-green-500" /> :
                                                                            <CopyOutlined className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
                                                                        }
                                                                        onClick={() => handleCopy(contact.phone, `${key}-phone`)}
                                                                        className="hover:bg-gray-200 dark:hover:bg-gray-600"
                                                                    />
                                                                </Tooltip>
                                                            </div>
                                                        </div>
                                                        <div className="flex items-center justify-between">
                                                            <Text className={`text-sm ${theme === 'dark' ? 'text-gray-300' : 'text-gray-600'}`}>
                                                                {t('unit.contact.email')}:
                                                            </Text>
                                                            <div className="flex items-center gap-2">
                                                                <Text className="text-sm font-mono text-indigo-600 dark:text-indigo-400 truncate max-w-32">
                                                                    {contact.email}
                                                                </Text>
                                                                <Tooltip title="Copy">
                                                                    <Button
                                                                        type="text"
                                                                        size="small"
                                                                        icon={copiedItem === `${key}-email` ?
                                                                            <CheckCircleOutlined className="text-green-500" /> :
                                                                            <CopyOutlined className={theme === 'dark' ? 'text-gray-400' : 'text-gray-600'} />
                                                                        }
                                                                        onClick={() => handleCopy(contact.email, `${key}-email`)}
                                                                        className="hover:bg-gray-200 dark:hover:bg-gray-600"
                                                                    />
                                                                </Tooltip>
                                                            </div>
                                                        </div>
                                                    </div>
                                                </div>
                                            </Card>
                                        </Motion.div>
                                    </Col>
                                ))}
                            </Row>
                        </div> */}

                        <Divider className="my-8" />

                        {/* Social Media Contacts */}
                        <div>
                            <div className="flex items-center gap-3 mb-6">
                                <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${theme === 'dark' ? 'bg-purple-600' : 'bg-purple-100'}`}>
                                    <SendOutlined className={`text-xl ${theme === 'dark' ? 'text-white' : 'text-purple-600'}`} />
                                </div>
                                <Title level={3} className={`mb-0! ${theme === 'dark' ? 'text-white' : 'text-gray-800'}`}>
                                    {t('unit.contact.socialMedia') || 'Social Media'}
                                </Title>
                            </div>

                            <Row gutter={[16, 16]}>
                                {socialContacts.map((social, index) => (
                                    <Col xs={12} sm={6} key={social.name}>
                                        <Motion.div
                                            initial={{ opacity: 0, scale: 0.9 }}
                                            animate={{ opacity: 1, scale: 1 }}
                                            transition={{ duration: 0.4, delay: 0.5 + index * 0.1 }}
                                            whileHover={{ scale: 1.05 }}
                                            whileTap={{ scale: 0.95 }}
                                        >
                                            <Button
                                                className={`w-full h-24 flex flex-col items-center justify-center rounded-2xl border-2 transition-all duration-300 ${social.color}`}
                                                onClick={() => handleSocial(social.url)}
                                            >
                                                <div className="text-3xl mb-2">{social.icon}</div>
                                                <Text className="text-sm font-semibold">{social.name}</Text>
                                            </Button>
                                        </Motion.div>
                                    </Col>
                                ))}
                            </Row>
                        </div>

                        <Divider className="my-8" />

                        {/* Office Information */}
                        <Motion.div
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ duration: 0.6, delay: 0.8 }}
                        >
                            <Card className={`rounded-2xl border-0 shadow-lg ${theme === 'dark'
                                ? 'bg-linear-to-br from-indigo-900/50 to-purple-900/50 border-indigo-700'
                                : 'bg-linear-to-br from-blue-50 to-indigo-50 border-blue-200'
                                }`}>
                                <div className="text-center py-6">
                                    <div className="flex items-center justify-center gap-3 mb-4">
                                        <div className={`w-16 h-16 rounded-2xl flex items-center justify-center ${theme === 'dark' ? 'bg-indigo-600' : 'bg-blue-100'
                                            }`}>
                                            <EnvironmentOutlined className={`text-2xl ${theme === 'dark' ? 'text-white' : 'text-blue-600'}`} />
                                        </div>
                                        <div>
                                            <Title level={3} className={`mb-1! ${theme === 'dark' ? 'text-white' : 'text-blue-900'}`}>
                                                {t('unit.contact.visitOffice')}
                                            </Title>
                                            <Text className={`text-base ${theme === 'dark' ? 'text-blue-200' : 'text-blue-700'}`}>
                                                175 Tay Son, Kim Lien, Ha Noi
                                            </Text>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-center gap-8 text-sm">
                                        <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${theme === 'dark' ? 'bg-indigo-800/50' : 'bg-blue-100'
                                            }`}>
                                            <ClockCircleOutlined className={theme === 'dark' ? 'text-blue-300' : 'text-blue-600'} />
                                            <span className={theme === 'dark' ? 'text-blue-200' : 'text-blue-700'}>
                                                {t('unit.contact.officeHours')}: 8:00 - 18:00
                                            </span>
                                        </div>
                                        <div className={`flex items-center gap-2 px-4 py-2 rounded-full ${theme === 'dark' ? 'bg-green-800/50' : 'bg-green-100'
                                            }`}>
                                            <SafetyOutlined className={theme === 'dark' ? 'text-green-300' : 'text-green-600'} />
                                            <span className={theme === 'dark' ? 'text-green-200' : 'text-green-700'}>
                                                {t('unit.contact.available24h')}
                                            </span>
                                        </div>
                                    </div>
                                </div>
                            </Card>
                        </Motion.div>

                        {/* Response Time */}
                        <Motion.div
                            initial={{ opacity: 0, scale: 0.9 }}
                            animate={{ opacity: 1, scale: 1 }}
                            transition={{ duration: 0.5, delay: 1 }}
                            className="text-center"
                        >
                            <div className={`inline-flex items-center gap-3 px-6 py-3 rounded-2xl ${theme === 'dark' ? 'bg-green-900/30 border border-green-700' : 'bg-green-50 border border-green-200'
                                }`}>
                                <StarOutlined className="text-green-500 text-lg" />
                                <Text className={`font-semibold ${theme === 'dark' ? 'text-green-200' : 'text-green-700'}`}>
                                    {t('unit.contact.responseTime')}: {t('unit.contact.within1hour')}
                                </Text>
                            </div>
                        </Motion.div>
                    </Motion.div>
                </div>
            </Modal>
        </>
    )
}

export default ContactModal
