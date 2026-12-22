import React, { useState, useEffect } from 'react'
import { useParams, useNavigate, useLocation } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { Button, Typography, Row, Col, Breadcrumb, Tag, Card } from 'antd'
import { ArrowLeftOutlined, HeartOutlined, PhoneOutlined, EnvironmentOutlined, HomeOutlined, CheckCircleOutlined } from '@ant-design/icons'
import ContactModal from './components/ContactModal'
import PageMeta from '@components/ui/PageMeta'
import { useGetUnitDetailQuery } from './hooks'

// Import components
import UnitGallery from './components/UnitGallery'
import UnitFeedback from './components/UnitFeedback'
import UnitContactCard from './components/UnitContactCard'
import UnitInfoCard from './components/UnitInfoCard'
import UnitLocationCard from './components/UnitLocationCard'
import { BUILDING } from '@constants'
import { motion as Motion } from 'framer-motion'
import { useSelector } from 'react-redux'
import { getTheme } from '@store/slices/uiSlice'
import { CarOutlined, } from '@ant-design/icons'
import { MdBalcony, MdBedroomParent, MdOutlineBathroom } from 'react-icons/md'
import UnitRecommendations from './components/UnitRecommendations'
import BookingDrawer from './components/BookingDrawer'

const { Title, Paragraph } = Typography

const DetailRoom = () => {
    const { id } = useParams()
    const navigate = useNavigate()
    const location = useLocation()
    const { t } = useTranslation()
    const theme = useSelector(getTheme);

    const [contactModalOpen, setContactModalOpen] = useState(false)
    const [bookingDrawerOpen, setBookingDrawerOpen] = useState(false)

    const { data: unit, isLoading, isFetching, isError, refetch } = useGetUnitDetailQuery(id)
    const room = unit?.data?.room
    const hotel = room?.hotel

    const features = [
        { icon: <MdBedroomParent className="text-white" />, label: t('unit.detail.singleBeds'), value: room?.bedSingle ?? 0 },
        { icon: <MdOutlineBathroom className="text-white" />, label: t('unit.detail.doubleBeds'), value: room?.bedDouble ?? 0 },
        { icon: <CarOutlined className="text-white" />, label: t('unit.detail.capacity'), value: room?.capacity ?? 0 },
        { icon: <MdBalcony className="text-white" />, label: t('unit.detail.balcony'), value: room?.hasBalcony ? t('common.yes') : t('common.no') }
    ]
    const amenities = hotel?.inventories || []

    const getStatusColor = (status) => {
        switch (status) {
            case 'AVAILABLE':
                return 'success'
            case 'OCCUPIED':
                return 'processing'
            case 'MAINTENANCE':
                return 'warning'
            default:
                return 'default'
        }
    }

    const getStatusText = (status) => {
        switch (status) {
            case 'AVAILABLE':
                return t('unit.booking.acceptingBookings')
            case 'LOCK':
                return t('unit.booking.unavailable')
            case 'OCCUPIED':
                return t('unit.detail.occupied')
            case 'MAINTENANCE':
                return t('unit.detail.maintenance')
            default:
                return status
        }
    }

    // Scroll to top when component mounts
    useEffect(() => {
        window.scrollTo(0, 0)
    }, [])

    useEffect(() => {
        const params = new URLSearchParams(location.search)
        const shouldOpenDrawer = location.state?.openBookingDrawer || params.get('booking') === '1'
        if (shouldOpenDrawer) {
            setBookingDrawerOpen(true)
        }
    }, [location.search, location.state])

    useEffect(() => {
        if (bookingDrawerOpen) refetch({ cancelRefetch: false })
    }, [bookingDrawerOpen, id, refetch])

    if (!room && !isLoading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
                <div className="text-center">
                    <Title level={2} className="text-gray-600 dark:text-gray-400">
                        {t('unit.detail.notFound')}
                    </Title>
                    <Button
                        type="primary"
                        onClick={() => navigate('/rooms')}
                        className="mt-4 bg-blue-600 hover:bg-blue-700"
                    >
                        {t('unit.detail.backToList')}
                    </Button>
                </div>
            </div>
        )
    }

    return (
        <>
            <PageMeta
                title={`${t('unit.detail.title')}`}
                description={t('unit.detail.description')}
            />

            {/* Breadcrumb */}
            <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 mt-20">
                <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
                    <Breadcrumb
                        items={[
                            { title: t('unit.detail.home'), href: '/' },
                            { title: t('unit.detail.rooms'), href: '/rooms' },
                            { title: room?.number }
                        ]}
                        className="text-gray-600! dark:text-gray-300!"
                    />
                </div>
            </div>

            {/* Hero Section with Image Slider */}
            <section className="relative min-h-[70vh] bg-linear-to-br from-blue-900 via-blue-700 to-blue-500 dark:from-indigo-900 dark:via-teal-600/30 dark:to-blue-900/50 overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-15">
                    <div className="absolute top-0 left-0 w-full h-full" style={{
                        backgroundImage: `url(${BUILDING.BD_3})`
                    }}></div>
                </div>

                <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">

                    {isLoading ?
                        <>
                            <Card
                                className={`h-96 w-1/2 ${theme === 'dark' ? 'bg-blue-950/70!' : 'bg-blue-50/20!'}`}
                                loading={true}
                            />
                        </>
                        : <>
                            <Motion.div
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                transition={{ duration: 0.8, delay: 0.2 }}
                                className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center"
                            >
                                {/* Left Side - Unit Info */}
                                <div className="text-white">
                                    <div className="flex items-center gap-4 mb-6">
                                        <Button
                                            icon={<ArrowLeftOutlined />}
                                            onClick={() => navigate('/rooms')}
                                            className="bg-white/20 hover:bg-white/30 border-white/30 text-white backdrop-blur-sm"
                                        >
                                            {t('unit.detail.backToList')}
                                        </Button>
                                    <Tag color={getStatusColor(room?.status)} className="text-sm px-3 py-1 bg-green-500/20 border-green-400/30 text-green-500!">
                                            {getStatusText(room?.status)}
                                        </Tag>
                                    </div>

                                    <Title level={1} className="text-white! text-4xl! md:text-5xl! font-bold! mb-6! leading-tight!">
                                        {t('unit.card.title', {
                                            type: room?.type?.name || t('unit.card.defaultType'),
                                            number: room?.number || '--'
                                        })}
                                    </Title>

                                    <div className="flex items-center gap-8 text-white mb-8">
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                                <HomeOutlined className="text-xl" />
                                            </div>
                                            <div>
                                                <div className="text-sm text-blue-200">{t('unit.detail.building')}</div>
                                                <div className="font-semibold text-xl">{hotel?.name}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                                <EnvironmentOutlined className="text-xl" />
                                            </div>
                                            <div>
                                                <div className="text-sm text-blue-200">{t('unit.detail.unitNumber')}</div>
                                                <div className="font-semibold text-3xl">{room?.number}</div>
                                            </div>
                                        </div>
                                        <div className="flex items-center gap-3">
                                            <div className="w-10 h-10 bg-white/20 rounded-full flex items-center justify-center">
                                                <EnvironmentOutlined className="text-xl" />
                                            </div>
                                            <div>
                                                <div className="text-sm text-blue-200">{t('unit.detail.floor')}</div>
                                                <div className="font-semibold text-3xl">{room?.floor}</div>
                                            </div>
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-4 mb-8">
                                        <Button
                                            type="primary"
                                            size="large"
                                            icon={<PhoneOutlined />}
                                            onClick={() => setContactModalOpen(true)}
                                            className="h-14 px-8 text-lg font-bold shadow-xl"
                                        >
                                            {t('unit.detail.contactNow')}
                                        </Button>
                                        <Button
                                            size="large"
                                            onClick={() => setBookingDrawerOpen(true)}
                                            className="h-14 px-8 text-lg font-semibold border-2 border-white text-blue-900 dark:text-blue-100 hover:bg-white hover:text-blue-600 backdrop-blur-sm transition-all duration-300"
                                        >
                                            {t('unit.actions.rentNow')}
                                        </Button>
                                        <Button
                                            size="large"
                                            icon={<HeartOutlined />}
                                            className="border-2 border-white text-blue-900 dark:text-blue-100 hover:bg-white hover:text-blue-600 h-14 px-6 text-lg font-semibold backdrop-blur-sm transition-all duration-300"
                                        >
                                            {t('unit.detail.favorite')}
                                        </Button>
                                    </div>

                                    {/* Price Card */}
                                    <div className="bg-white/10 backdrop-blur-md border border-white/20 rounded-2xl p-6">
                                        <div className="text-center">
                                            <div className="text-4xl font-bold text-white mb-2">
                                                {room?.type?.pricePerNight ? new Intl.NumberFormat('vi-VN', {
                                                    style: 'currency',
                                                    currency: 'VND',
                                                    minimumFractionDigits: 0
                                                }).format(Number(room?.type?.pricePerNight)) : t('unit.detail.negotiable')}
                                            </div>
                                            <div className="text-blue-200 mb-4">{t('unit.detail.price')}</div>
                                            <div className="grid grid-cols-3 gap-4">
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-white">{room?.capacity ?? 0}</div>
                                                    <div className="text-sm text-blue-200">{t('unit.detail.capacity')}</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-white">{room?.bedSingle ?? 0}</div>
                                                    <div className="text-sm text-blue-200">{t('unit.detail.singleBeds')}</div>
                                                </div>
                                                <div className="text-center">
                                                    <div className="text-2xl font-bold text-white">{room?.bedDouble ?? 0}</div>
                                                    <div className="text-sm text-blue-200">{t('unit.detail.doubleBeds')}</div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </div>

                                {/* Right Side - Image Slider */}
                                <div className="relative">
                                    {room?.images?.length > 0 && (
                                        <UnitGallery unit={room} />
                                    )}
                                </div>
                            </Motion.div>
                        </>
                    }
                </div>
            </section>

            {/* Main Content */}
            <Motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.8, ease: "easeOut" }}
                className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-gray-50 dark:bg-gray-900 min-h-screen">
                <Row gutter={[32, 32]}>
                    {/* Left Column - Details */}
                    <Col xs={24} lg={16}>
                        <Card className="mb-8 shadow-xl border-0 bg-linear-to-br from-white to-blue-50 dark:from-gray-800 dark:to-gray-900">
                            <div className="text-center mb-8">
                                <Title level={2} className="mb-2">
                                    {t('unit.detail.specifications')}
                                </Title>
                                <div className="w-24 h-1 bg-linear-to-r from-blue-500 to-blue-600 mx-auto rounded-full"></div>
                            </div>
                            <div className="grid grid-cols-2 md:grid-cols-4 gap-6">
                                {features.map((feature, index) => (
                                    <div key={index} className="group relative">
                                        <div className="text-center p-6 bg-white dark:bg-gray-800 rounded-2xl shadow-lg hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:border-blue-300 dark:hover:border-blue-600 group-hover:scale-105">
                                            <div className="w-16 h-16 bg-linear-to-br from-blue-500 to-blue-600 rounded-full flex items-center justify-center mx-auto mb-4 group-hover:from-blue-600 group-hover:to-blue-700 transition-all duration-300">
                                                <div className="text-2xl text-white">{feature.icon}</div>
                                            </div>
                                            <div className="text-3xl font-bold text-gray-800 dark:text-gray-200 mb-2">
                                                {feature.value}
                                            </div>
                                            <div className="text-sm text-gray-600 dark:text-gray-400 font-medium">
                                                {feature.label}
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>

                        <Card className="mb-8 shadow-xl border-0 bg-linear-to-br from-white to-gray-50 dark:from-gray-800 dark:to-gray-900">
                            <div className="text-center mb-8">
                                <Title level={2} className="text-gray-800 dark:text-gray-200 mb-2">
                                    {t('unit.detail.overview')}
                                </Title>
                                <div className="w-24 h-1 bg-linear-to-r from-blue-500 to-blue-600 mx-auto rounded-full"></div>
                            </div>
                            <div className="relative">
                                <div className="absolute top-0 left-0 w-16 h-16 bg-linear-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 rounded-full opacity-20"></div>
                                <div className="absolute bottom-0 right-0 w-12 h-12 bg-linear-to-br from-blue-200 to-blue-300 dark:from-blue-800 dark:to-blue-700 rounded-full opacity-30"></div>
                                <div className="relative z-10">
                                    <Paragraph className="text-gray-700 dark:text-gray-200! leading-relaxed text-lg">
                                        {room?.type?.description || t('unit.detail.defaultDescription')}
                                    </Paragraph>
                                </div>
                            </div>
                        </Card>

                        <Card className="shadow-xl border-0 bg-linear-to-br from-white to-green-50 dark:from-gray-800 dark:to-gray-900">
                            <div className="text-center mb-8">
                                <Title level={2} className="mb-2">
                                    {t('unit.detail.amenities')}
                                </Title>
                                <div className="w-24 h-1 bg-linear-to-r from-green-500 to-green-600 mx-auto rounded-full"></div>
                            </div>
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {amenities?.map((service, index) => (
                                    <div key={index} className="group">
                                        <div className="flex items-start gap-3 p-4 bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:border-green-300 dark:hover:border-green-600 group-hover:scale-105">
                                            <div className="w-8 h-8 bg-linear-to-br from-green-500 to-green-600 rounded-full flex items-center justify-center group-hover:from-green-600 group-hover:to-green-700 transition-all duration-300 shrink-0">
                                                <CheckCircleOutlined className="text-white text-sm" />
                                            </div>
                                            <div className="flex-1">
                                                <div className="text-gray-700 dark:text-gray-300 font-medium group-hover:text-green-600 dark:group-hover:text-green-400 transition-colors duration-300 mb-1">
                                                    {service?.supplyItem?.name || t('unit.detail.inventoryItem')}
                                                </div>
                                                <div className="text-sm text-gray-500 dark:text-gray-400">
                                                    {t('unit.detail.inventoryQuantity', { count: service?.quantity ?? 0 })}
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                ))}
                            </div>
                        </Card>
                    </Col>

                    {/* Right Column - Contact and Info */}
                    <Col xs={24} lg={8}>
                        <UnitContactCard onContactClick={() => setContactModalOpen(true)} />
                        <UnitInfoCard room={room} />
                        <UnitLocationCard room={room} />
                    </Col>
                </Row>
            </Motion.div>

            <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 bg-gray-50 dark:bg-gray-900 min-h-screen">
                <UnitFeedback unit={unit} />
                <UnitRecommendations />
            </div>

            {/* Contact Modal */}
            <ContactModal
                open={contactModalOpen}
                onClose={() => setContactModalOpen(false)}
                unitInfo={unit}
            />
            {room && <BookingDrawer
                key={room.id}
                open={bookingDrawerOpen}
                onClose={() => setBookingDrawerOpen(false)}
                room={room}
                searchDates={location.state}
                checking={isFetching}
                scheduleError={isError}
                onRetry={() => refetch()}
            />}
        </>
    )
}

export default DetailRoom
