import React from 'react'
import { Card, Typography, Tag, Skeleton, Button } from 'antd'
import { useTranslation } from 'react-i18next'
import { motion as Motion } from 'framer-motion'
import { useAvailableUnits } from '../../room/hooks'
import { useNavigate } from 'react-router-dom'
import { EyeOutlined, HeartOutlined } from '@ant-design/icons'
import { BUILDING } from '../../../../constants'

const { Title, Text } = Typography

export default function UnitRecommendations() {
    const { t } = useTranslation()
    const navigate = useNavigate()

    const { data: availableUnitsData, isLoading: isLoadingAvailableUnits } = useAvailableUnits({ limit: 8 })

    const availableUnits = availableUnitsData?.data?.items || []

    const handleViewRoom = (unitId) => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        navigate(`/rooms/${unitId}`)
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

    const getUnitImage = (unit) => {
        if (unit?.images?.length) {
            const mainImage = unit.images.find((image) => image.isMain)
            const sortedImages = [...unit.images].sort((a, b) => a.displayOrder - b.displayOrder)
            return mainImage?.imageURL || sortedImages[0]?.imageURL || BUILDING.ROOMDEFAULT
        }
        return BUILDING.ROOMDEFAULT
    }

    return (
        <div className="mt-16">
            <Motion.div
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true, amount: 0.2 }}
                transition={{ duration: 0.6 }}
            >
                <div className="text-center mb-12">
                    <Title level={2} className="text-3xl! font-bold! mb-4! bg-linear-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">
                        {t('unit.detail.recommendations')}
                    </Title>
                    <Text className="text-lg text-gray-600 dark:text-gray-400">
                        {t('unit.detail.recommendationsDesc')}
                    </Text>
                </div>

                {isLoadingAvailableUnits ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {[1, 2, 3, 4].map((item) => (
                            <Card key={item} className="rounded-2xl overflow-hidden">
                                <Skeleton.Image className="w-full! h-48!" />
                                <div className="p-4">
                                    <Skeleton active paragraph={{ rows: 3 }} />
                                </div>
                            </Card>
                        ))}
                    </div>
                ) : availableUnits?.length > 0 ? (
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
                        {availableUnits?.slice(0, 8).map((unit, index) => (
                            <Motion.div
                                key={unit.id}
                                initial={{ opacity: 0, y: 20 }}
                                whileInView={{ opacity: 1, y: 0 }}
                                viewport={{ once: true, amount: 0.2 }}
                                transition={{ duration: 0.5, delay: index * 0.1 }}
                                whileHover={{ y: -8 }}
                            >
                                <Card
                                    hoverable
                                    className="rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl transition-all duration-300 border-0 bg-white dark:bg-gray-800"
                                    cover={
                                        <div className="relative">
                                            <div className="relative w-full aspect-4/3 bg-gray-200">
                                                <img
                                                    src={getUnitImage(unit)}
                                                    alt={unit?.number || unit?.type?.name}
                                                    className="absolute inset-0 w-full h-full object-cover"
                                                    onError={(e) => {
                                                        if (e.currentTarget.getAttribute('src') !== BUILDING.ROOMDEFAULT) e.currentTarget.src = BUILDING.ROOMDEFAULT
                                                    }}
                                                />
                                                <div className="absolute top-3 right-3">
                                                    <Button
                                                        type="text"
                                                        shape="circle"
                                                        icon={<HeartOutlined />}
                                                        className="bg-white/80 hover:bg-white text-gray-600 hover:text-red-500"
                                                    />
                                                </div>
                                            </div>
                                        </div>
                                    }
                                    actions={[
                                        <Button
                                            key="view"
                                            type="primary"
                                            icon={<EyeOutlined />}
                                            onClick={() => handleViewRoom(unit.id)}
                                            className="w-full"
                                        >
                                            {t('common.view')}
                                        </Button>
                                    ]}
                                >
                                    <div className="">
                                        <div className="flex items-center justify-between mb-3">
                                            <span className="text-xl font-bold text-indigo-600 dark:text-indigo-400">
                                                {formatPrice(unit?.type?.pricePerNight)}
                                            </span>
                                            <div className="text-sm text-gray-500">
                                                {t('unit.detail.capacity')}: {unit?.capacity ?? 0}
                                            </div>
                                        </div>
                                        <div className="font-semibold text-lg mb-2 line-clamp-2 text-gray-800 dark:text-gray-200">
                                            {t('unit.card.title', {
                                                type: unit?.type?.name || t('unit.card.defaultType'),
                                                number: unit?.number || '--'
                                            })}
                                        </div>
                                        <div className="flex items-center gap-4 text-sm text-gray-500">
                                            <span>{unit?.bedSingle ?? 0} {t('unit.detail.singleBeds')}</span>
                                            <span>•</span>
                                            <span>{unit?.bedDouble ?? 0} {t('unit.detail.doubleBeds')}</span>
                                        </div>
                                        {unit?.hotel?.name && (
                                            <div className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                                                {unit?.hotel?.name}
                                            </div>
                                        )}
                                    </div>
                                </Card>
                            </Motion.div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-12">
                        <Text className="text-gray-500 text-lg">
                            {t('unit.detail.noRecommendations')}
                        </Text>
                    </div>
                )}
            </Motion.div>
        </div>
    )
}


