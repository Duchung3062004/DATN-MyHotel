import React, { useState, useEffect, useRef } from 'react'
import { Button, Typography, Skeleton } from 'antd'
import { Link, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { FaStar, FaBed, FaUsers, FaArrowRight, FaHeart, FaRegHeart, FaMapMarkerAlt } from 'react-icons/fa'
import { MdBalcony } from 'react-icons/md'
import { useQuery } from '@tanstack/react-query'
import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

const { Title, Paragraph } = Typography

const FeaturedRooms = () => {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const [favorites, setFavorites] = useState(new Set())
    const sectionRef = useRef(null)
    const [isVisible, setIsVisible] = useState(false)

    // Fetch rooms from API
    const { data, isLoading } = useQuery({
        queryKey: ['featured-rooms'],
        queryFn: async () => {
            const response = await apiClient.get(`${API_BASE_URL}/rooms?page=1&limit=6&status=AVAILABLE`)
            return response.data?.data || response.data
        },
        staleTime: 5 * 60 * 1000
    })

    const rooms = data?.items || []

    useEffect(() => {
        const observer = new IntersectionObserver(
            ([entry]) => {
                if (entry.isIntersecting) {
                    setIsVisible(true)
                    observer.disconnect()
                }
            },
            { threshold: 0.1 }
        )
        if (sectionRef.current) {
            observer.observe(sectionRef.current)
        }
        return () => observer.disconnect()
    }, [])

    const toggleFavorite = (id) => {
        setFavorites(prev => {
            const newFavorites = new Set(prev)
            if (newFavorites.has(id)) {
                newFavorites.delete(id)
            } else {
                newFavorites.add(id)
            }
            return newFavorites
        })
    }

    const formatPrice = (price) => {
        return new Intl.NumberFormat('vi-VN', {
            style: 'currency',
            currency: 'VND'
        }).format(price)
    }

    const getMainImage = (room) => {
        const images = room?.images || []
        const mainImage = images.find(img => img.isMain) || images[0]
        return mainImage?.imageURL || 'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400'
    }

    const handleViewRoom = (roomId) => {
        window.scrollTo({ top: 0, behavior: 'smooth' })
        navigate(`/rooms/${roomId}`)
    }

    const handleRentNow = (e, roomId) => {
        e.stopPropagation()
        window.scrollTo({ top: 0, behavior: 'smooth' })
        navigate(`/rooms/${roomId}`, { state: { openBookingDrawer: true } })
    }

    return (
        <section ref={sectionRef} className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4">
                {/* Header */}
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-blue-100 dark:bg-blue-900/30 text-blue-600 dark:text-blue-400 rounded-full text-sm font-semibold mb-4">
                        {t('home.featuredRooms.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('home.featuredRooms.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('home.featuredRooms.subtitle')}
                    </Paragraph>
                </div>

                {/* Rooms Grid */}
                {isLoading ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {[1, 2, 3, 4, 5, 6].map((item) => (
                            <div key={item} className="bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg">
                                <Skeleton.Image active className="w-full! h-56!" />
                                <div className="p-5">
                                    <Skeleton active paragraph={{ rows: 3 }} />
                                </div>
                            </div>
                        ))}
                    </div>
                ) : isVisible && rooms.length > 0 ? (
                    <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
                        {rooms.map((room) => (
                            <div
                                key={room.id}
                                className="group bg-white dark:bg-gray-800 rounded-2xl overflow-hidden shadow-lg hover:shadow-2xl hover:-translate-y-2 transition-all duration-300 cursor-pointer"
                                onClick={() => handleViewRoom(room.id)}
                            >
                                {/* Image */}
                                <div className="relative h-56 overflow-hidden">
                                    <img
                                        src={getMainImage(room)}
                                        alt={room.type?.name || `Room ${room.number}`}
                                        className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-500"
                                    />
                                    <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent"></div>

                                    {/* Favorite Button */}
                                    <button
                                        onClick={(e) => {
                                            e.stopPropagation()
                                            toggleFavorite(room.id)
                                        }}
                                        className="absolute top-4 right-4 w-10 h-10 bg-white/90 rounded-full flex items-center justify-center shadow-lg hover:bg-white transition-colors"
                                    >
                                        {favorites.has(room.id) ? (
                                            <FaHeart className="text-red-500" />
                                        ) : (
                                            <FaRegHeart className="text-gray-600" />
                                        )}
                                    </button>

                                    {/* Status Badge */}
                                    <div className="absolute top-4 left-4 px-3 py-1 bg-green-500 text-white text-xs font-semibold rounded-full">
                                        {t('home.featuredRooms.available')}
                                    </div>

                                    {/* Price Badge */}
                                    <div className="absolute bottom-4 right-4 bg-white/95 dark:bg-gray-800/95 backdrop-blur-sm px-4 py-2 rounded-xl shadow-lg">
                                        <div className="text-lg font-bold text-blue-600 dark:text-blue-400">
                                            {formatPrice(room.type?.pricePerNight || 0)}
                                        </div>
                                        <div className="text-xs text-gray-500 dark:text-gray-400">
                                            /{t('home.featuredRooms.perNight')}
                                        </div>
                                    </div>

                                    {/* Hotel Info */}
                                    <div className="absolute bottom-4 left-4 flex items-center gap-2 text-white text-sm">
                                        <FaMapMarkerAlt />
                                        <span className="truncate max-w-[150px]">{room.hotel?.name || 'Hotel'}</span>
                                    </div>
                                </div>

                                {/* Content */}
                                <div className="p-5">
                                    <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-2 line-clamp-1">
                                        {room.type?.name || `Room ${room.number}`}
                                    </h3>
                                    <p className="text-sm text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
                                        {room.type?.description || t('home.featuredRooms.defaultDescription')}
                                    </p>

                                    {/* Features */}
                                    <div className="flex flex-wrap gap-3 mb-4">
                                        <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                                            <FaBed className="text-blue-500" />
                                            <span>{room.bedSingle > 0 ? `${room.bedSingle} ${t('home.featuredRooms.singleBed')}` : ''}</span>
                                            <span>{room.bedDouble > 0 ? `${room.bedDouble} ${t('home.featuredRooms.doubleBed')}` : ''}</span>
                                        </div>
                                        <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                                            <FaUsers className="text-purple-500" />
                                            <span>{room.capacity} {t('home.featuredRooms.guests')}</span>
                                        </div>
                                        {room.hasBalcony && (
                                            <div className="flex items-center gap-1.5 text-sm text-gray-600 dark:text-gray-400">
                                                <MdBalcony className="text-green-500" />
                                                <span>{t('home.featuredRooms.balcony')}</span>
                                            </div>
                                        )}
                                    </div>

                                    {/* Rating */}
                                    <div className="flex items-center gap-2 mb-4">
                                        <div className="flex items-center gap-1">
                                            {[1, 2, 3, 4, 5].map((star) => (
                                                <FaStar key={star} className="text-yellow-400 text-sm" />
                                            ))}
                                        </div>
                                        <span className="text-sm text-gray-600 dark:text-gray-400">(4.9)</span>
                                    </div>

                                    {/* Actions */}
                                    <div className="flex gap-3">
                                        <Button
                                            type="primary"
                                            className="flex-1 h-11 rounded-xl font-semibold bg-linear-to-r from-blue-600 to-indigo-600 border-none"
                                            onClick={(e) => handleRentNow(e, room.id)}
                                        >
                                            {t('home.featuredRooms.bookNow')}
                                        </Button>
                                        <Button
                                            className="h-11 px-5 rounded-xl font-semibold"
                                            onClick={(e) => {
                                                e.stopPropagation()
                                                handleViewRoom(room.id)
                                            }}
                                        >
                                            {t('home.featuredRooms.viewDetail')}
                                        </Button>
                                    </div>
                                </div>
                            </div>
                        ))}
                    </div>
                ) : (
                    <div className="text-center py-20">
                        <Paragraph className="text-gray-500 dark:text-gray-400">
                            {t('home.featuredRooms.noRooms')}
                        </Paragraph>
                    </div>
                )}

                {/* View All Button */}
                {rooms.length > 0 && (
                    <div className="text-center mt-12">
                        <Link to="/rooms">
                            <Button
                                type="primary"
                                size="large"
                                className="h-14 px-10 text-lg font-semibold rounded-xl bg-linear-to-r from-blue-600 to-indigo-600 border-none hover:from-blue-700 hover:to-indigo-700"
                            >
                                {t('home.featuredRooms.viewAll')}
                                <FaArrowRight className="ml-2" />
                            </Button>
                        </Link>
                    </div>
                )}
            </div>
        </section>
    )
}

export default FeaturedRooms
