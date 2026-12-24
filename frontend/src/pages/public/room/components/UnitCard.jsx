import React from 'react'
import { useTranslation } from 'react-i18next'
import { useNavigate } from 'react-router-dom'
import { Button, Card, Tag, Typography, Row, Col, } from 'antd'
import { HeartOutlined, } from '@ant-design/icons'
import { FaBed, FaUserFriends } from "react-icons/fa";
import { MdOutlineBalcony } from "react-icons/md";
import { BUILDING } from '@constants'
import { toast } from 'react-toastify'

const { Text, Title } = Typography

const UnitCard = ({ unit, checkIn, checkOut }) => {
    const { t } = useTranslation()
    const navigate = useNavigate()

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
                return t('unit.status.available')
            case 'OCCUPIED':
                return t('unit.status.occupied')
            case 'MAINTENANCE':
                return t('unit.status.maintenance')
            default:
                return status
        }
    }

    const handleViewDetails = () => {
        navigate(`/rooms/${unit.id}`, { state: { checkIn, checkOut } })
    }

    const handleRentNow = (event) => {
        event.stopPropagation()
        navigate(`/rooms/${unit.id}`, { state: { openBookingDrawer: true, checkIn, checkOut } })
    }

    const handleAddInterested = () => {
        toast.success(t('unit.toast.addFavorite'))
    }

    const formatPrice = (price) => {
        const normalizedPrice = Number(price)
        if (!Number.isFinite(normalizedPrice)) return t('unit.detail.negotiable')
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND',
            minimumFractionDigits: 0
        }).format(normalizedPrice)
    }

    // Get image from images or use default
    const getUnitImage = () => {
        if (unit?.images && unit?.images?.length > 0) {
            const mainImage = unit.images.find((image) => image.isMain)
            const sortedImages = [...unit.images].sort((a, b) => a.displayOrder - b.displayOrder)
            return mainImage?.imageURL || sortedImages[0]?.imageURL || BUILDING.ROOMDEFAULT
        }
        return BUILDING.ROOMDEFAULT
    }

    // Format date
    const formatDate = (dateString) => {
        if (!dateString) return null
        return new Date(dateString).toLocaleDateString('vi-VN', {
            day: '2-digit',
            month: '2-digit',
            year: 'numeric'
        })
    }
    return (
        <Card
            className="mb-6 transition-all duration-500 border-0 bg-linear-to-br from-white to-blue-50/30 dark:from-gray-800 dark:to-gray-900 overflow-hidden group cursor-pointer"
            styles={{ body: { padding: '0' } }}
        >
            <div className="relative overflow-hidden">
                {/* Background Pattern */}
                <div className="absolute inset-0 opacity-15">
                    <div className="absolute top-0 left-0 w-full h-full" style={{
                        backgroundImage: `url(${getUnitImage()})`
                    }}></div>
                </div>

                <Row gutter={[0, 0]} align="middle" className="relative z-10">
                    {/* Left Column - Image */}
                    <Col xs={24} sm={8} md={6}>
                        <div className="relative h-40 sm:h-48 bg-linear-to-br from-blue-100 to-blue-200 overflow-hidden">
                            <img
                                alt={unit?.number || unit?.type?.name}
                                src={getUnitImage()}
                                className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110 rounded-xl"
                                onError={(e) => {
                                    if (e.currentTarget.getAttribute('src') !== BUILDING.ROOMDEFAULT) e.currentTarget.src = BUILDING.ROOMDEFAULT
                                }}
                            />

                            {/* Heart Icon */}
                            <div className="absolute top-3 right-3">
                                <button
                                    className="w-10 h-10 bg-white/90 backdrop-blur-sm rounded-full flex items-center justify-center hover:bg-white hover:scale-110 transition-all duration-300 shadow-lg"
                                    onClick={() => { handleAddInterested() }}
                                >
                                    <HeartOutlined className="text-red-500 text-lg" />
                                </button>
                            </div>

                            {/* Photo Count */}
                            <div className="absolute bottom-3 right-3">
                                <div className="bg-black/70 backdrop-blur-sm text-white text-xs px-3 py-1 rounded-full">
                                    {unit?.images?.length || 1} {t('common.photos')}
                                </div>
                            </div>

                            {/* Status Badge */}
                            <div className="absolute bottom-3 left-3">
                                <Tag color={getStatusColor(unit?.status)} className="text-xs font-semibold px-3 py-1 shadow-lg">
                                    {getStatusText(unit?.status)}
                                </Tag>
                            </div>
                        </div>
                    </Col>

                    {/* Right Column - Information */}
                    <Col xs={24} sm={16} md={18}>
                        <div className="p-6" onClick={handleViewDetails}>
                            <div className="space-y-4">
                                {/* Title */}
                                <Title level={4} className="mb-3 text-gray-900 dark:text-gray-100 text-xl leading-tight group-hover:text-blue-600 transition-colors">
                                    {t('unit.card.title', {
                                        type: unit?.type?.name || t('unit.card.defaultType'),
                                        number: unit?.number || '--'
                                    })}
                                </Title>

                                {/* Price and Area */}
                                <div className="flex items-center gap-6 mb-4">
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 bg-orange-500 rounded-full"></div>
                                        <Text strong className="text-orange-500 text-2xl">
                                            {formatPrice(unit?.type?.pricePerNight)}
                                        </Text>
                                    </div>
                                    <div className="flex items-center gap-2">
                                        <div className="w-3 h-3 bg-blue-500 rounded-full"></div>
                                        <Text className="text-gray-600 dark:text-gray-300 text-lg">
                                            {t('unit.card.perNight')}
                                        </Text>
                                    </div>
                                </div>

                                {/* Description */}
                                <Text className="text-gray-600 dark:text-gray-300 text-base leading-relaxed line-clamp-2 mb-4">
                                    {unit?.type?.description || t('unit.card.defaultDescription')}
                                </Text>

                                {/* Features Grid */}
                                <div className="grid grid-cols-4 gap-4 mb-4">
                                    <div className="text-center p-3 bg-linear-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl">
                                        <div className="flex items-center justify-center">
                                            <FaBed className="text-blue-500 mb-1 size-6" />
                                        </div>
                                        <Text className="text-sm text-gray-700 dark:text-gray-300 block font-semibold">
                                            {unit?.bedSingle ?? 0}
                                        </Text>
                                        <Text className="text-xs text-gray-500 dark:text-gray-300 block">
                                            {t('unit.features.bedSingle')}
                                        </Text>
                                    </div>
                                    <div className="text-center p-3 bg-linear-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl">
                                        <div className="flex items-center justify-center">
                                            <FaBed className="text-blue-500 mb-1 size-6" />
                                        </div>
                                        <Text className="text-sm text-gray-700 dark:text-gray-300 block font-semibold">
                                            {unit?.bedDouble ?? 0}
                                        </Text>
                                        <Text className="text-xs text-gray-500 dark:text-gray-300 block">
                                            {t('unit.features.bedDouble')}
                                        </Text>
                                    </div>
                                    <div className="text-center p-3 bg-linear-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl">
                                        <div className="flex items-center justify-center">
                                            <FaUserFriends className="text-blue-500 mb-1 size-6" />
                                        </div>
                                        <Text className="text-sm text-gray-700 dark:text-gray-300 block font-semibold">
                                            {unit?.capacity ?? 0}
                                        </Text>
                                        <Text className="text-xs text-gray-500 dark:text-gray-300 block">
                                            {t('unit.features.capacity')}
                                        </Text>
                                    </div>
                                    <div className="text-center p-3 bg-linear-to-br from-blue-50 to-blue-100 dark:from-blue-900/20 dark:to-blue-800/20 rounded-xl">
                                        <div className="flex items-center justify-center">
                                            <MdOutlineBalcony className="text-blue-500 mb-1 size-6" />
                                        </div>
                                        <Text className="text-sm text-gray-700 dark:text-gray-300 block font-semibold">
                                            {unit?.hasBalcony ? t('common.yes') : t('common.no')}
                                        </Text>
                                        <Text className="text-xs text-gray-500 dark:text-gray-300 block">
                                            {t('unit.features.balcony')}
                                        </Text>
                                    </div>
                                </div>

                                {/* Actions and Metadata */}
                                <div className="flex flex-col gap-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                                    <div className="flex flex-wrap items-center justify-between gap-3 text-sm text-gray-500 dark:text-gray-500">
                                        <div className="flex items-center gap-2">
                                            <span>🕒</span>
                                            <span className="text-gray-500 dark:text-gray-400">{formatDate(unit?.createdAt)}</span>
                                        </div>
                                        <div className="flex items-center gap-2">
                                            <span>📍</span>
                                            <span className="text-gray-500 dark:text-gray-400">{unit?.hotel?.address}</span>
                                        </div>
                                    </div>
                                    <div className="flex items-center justify-end">
                                        <Button
                                            type="primary"
                                            onClick={handleRentNow}
                                            className="bg-blue-600 hover:bg-blue-700 border-blue-600 shadow-md hover:shadow-lg"
                                            disabled={unit?.status !== 'AVAILABLE'}
                                        >
                                            {t('unit.actions.rentNow')}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        </div>
                    </Col>
                </Row>
            </div>
        </Card>
    )

}

export default UnitCard
