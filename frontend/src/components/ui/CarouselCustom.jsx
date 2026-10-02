import React, { useState, useCallback, useMemo, memo, useEffect, useRef } from 'react';
import { Carousel } from 'antd';
import {
  FaStar,
  FaBed,
  FaUserFriends,
  FaWifi,
  FaSwimmingPool,
  FaParking,
} from "react-icons/fa";
import {
  AiOutlineHeart,
  AiFillHeart,
} from "react-icons/ai";
import {
  BiMapPin,
  BiTime
} from "react-icons/bi";
import { useTranslation } from 'react-i18next';

// Memoized Card Component để tránh re-render không cần thiết
const HotelCard = memo(({ item, index, favorites, toggleFavorite, renderStars, formatPrice, t }) => (
  <div className="px-2">
    <div className="group bg-white rounded-2xl shadow-xl hover:shadow-2xl transition-all duration-500 overflow-hidden transform hover:-translate-y-2">
      {/* Image Container */}
      <div className="relative h-64 overflow-hidden">
        <img
          src={item.image || "https://images.unsplash.com/photo-1600585154340-be6161a56a0c"}
          alt={item.title || "Hotel Room"}
          className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-110"
          loading="lazy"
        />

        {/* Gradient Overlay */}
        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />

        {/* Favorite Button */}
        <button
          type="button"
          onClick={() => toggleFavorite(index)}
          className="absolute top-4 right-4 bg-white/90 backdrop-blur-sm p-3 rounded-full shadow-lg hover:bg-white hover:scale-110 transition-all duration-300 z-10"
          aria-label="Thêm vào yêu thích"
        >
          {favorites.has(index) ? (
            <AiFillHeart className="text-red-500" size={20} />
          ) : (
            <AiOutlineHeart className="text-gray-600" size={20} />
          )}
        </button>

        {/* Rating Stars */}
        <div className="absolute top-4 left-4 flex space-x-1 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-full shadow-lg">
          {renderStars(item.rating || 4)}
          <span className="ml-2 text-sm font-semibold text-gray-700">
            {item.rating || 4}.0
          </span>
        </div>

        {/* Price Badge */}
        <div className="absolute bottom-4 right-4 bg-gradient-to-r from-blue-600 to-purple-600 text-white px-4 py-2 rounded-xl shadow-lg">
          <div className="text-lg font-bold">
            {formatPrice(item.price || 450000)}
          </div>
          <div className="text-xs opacity-90">/ đêm</div>
        </div>

        {/* Location Badge */}
        {item.location && (
          <div className="absolute bottom-4 left-4 bg-white/90 backdrop-blur-sm px-3 py-2 rounded-lg shadow-lg flex items-center gap-2">
            <BiMapPin className="text-blue-600" size={16} />
            <span className="text-sm font-medium text-gray-700">{item.location}</span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        {/* Title and Description */}
        <div className="mb-4">
          <h3 className="text-xl font-bold text-gray-800 mb-2 line-clamp-1">
            {item.title || "Garden Deluxe"}
          </h3>
          <p className="text-gray-600 text-sm leading-relaxed line-clamp-2">
            {item.description || "Phòng tiêu chuẩn nhìn ra vườn, không gian xanh mát với đầy đủ tiện nghi hiện đại."}
          </p>
        </div>

        {/* Amenities */}
        <div className="flex flex-wrap gap-2 mb-4">
          {item.amenities?.map((amenity, amenityIndex) => (
            <span
              key={amenityIndex}
              className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium"
            >
              {amenity.icon}
              {amenity.name}
            </span>
          )) || (
              <>
                <span className="flex items-center gap-1 bg-blue-50 text-blue-700 px-3 py-1 rounded-full text-xs font-medium">
                  <FaWifi size={12} />
                  WiFi
                </span>
                <span className="flex items-center gap-1 bg-green-50 text-green-700 px-3 py-1 rounded-full text-xs font-medium">
                  <FaSwimmingPool size={12} />
                  Hồ bơi
                </span>
                <span className="flex items-center gap-1 bg-purple-50 text-purple-700 px-3 py-1 rounded-full text-xs font-medium">
                  <FaParking size={12} />
                  Đỗ xe
                </span>
              </>
            )}
        </div>

        {/* Room Details */}
        <div className="flex items-center justify-between text-gray-600 text-sm mb-6">
          <div className="flex items-center gap-2">
            <FaBed className="text-blue-600" size={16} />
            <span className="font-medium">{item.beds || "1 giường"}</span>
          </div>
          <div className="flex items-center gap-2">
            <FaUserFriends className="text-green-600" size={16} />
            <span className="font-medium">{item.guests || "2 khách"}</span>
          </div>
          <div className="flex items-center gap-2">
            <BiTime className="text-orange-600" size={16} />
            <span className="font-medium">{item.size || "25m²"}</span>
          </div>
          <span className="bg-gradient-to-r from-blue-100 to-purple-100 text-blue-800 px-3 py-1 rounded-full text-xs font-semibold">
            {item.category || "Standard"}
          </span>
        </div>

        {/* Action Buttons */}
        <div className="flex gap-3">
          <button
            type="button"
            className="flex-1 bg-gradient-to-r from-blue-600 to-purple-600 text-white py-3 rounded-xl font-semibold hover:from-blue-700 hover:to-purple-700 transform hover:scale-105 transition-all duration-300 shadow-lg hover:shadow-xl"
          >
            {t('public.carousel.book_now')}
          </button>
          <button
            type="button"
            className="px-6 py-3 border-2 border-gray-300 text-gray-700 rounded-xl font-semibold hover:border-blue-500 hover:text-blue-600 transition-all duration-300"
          >
            {t('public.carousel.detail')}
          </button>
        </div>
      </div>
    </div>
  </div>
));

const CarouselCustom = () => {
  const { t } = useTranslation()
  const [favorites, setFavorites] = useState(new Set());
  const [currentSlide, setCurrentSlide] = useState(0);
  const [isVisible, setIsVisible] = useState(false);
  const carouselRef = useRef(null);

  const listItems = useMemo(() => [
    {
      id: 1,
      title: "Garden Deluxe Suite",
      description: "Phòng suite cao cấp với view vườn xanh mát, không gian rộng rãi và đầy đủ tiện nghi hiện đại.",
      image: "https://images.unsplash.com/photo-1600585154340-be6161a56a0c",
      price: 1200000,
      rating: 5,
      location: "Hồ Chí Minh",
      beds: "1 giường đôi",
      guests: "2 khách",
      size: "35m²",
      category: "Deluxe"
    },
    {
      id: 2,
      title: "Ocean View Premium",
      description: "Phòng premium với view biển tuyệt đẹp, ban công riêng và không gian sang trọng.",
      image: "https://images.unsplash.com/photo-1566073771259-6a8506099945",
      price: 1800000,
      rating: 5,
      location: "Nha Trang",
      beds: "1 giường king",
      guests: "2 khách",
      size: "45m²",
      category: "Premium"
    },
    {
      id: 3,
      title: "City Center Business",
      description: "Phòng business tại trung tâm thành phố, tiện lợi cho công tác và du lịch.",
      image: "https://images.unsplash.com/photo-1595576508898-0ad5c879a061",
      price: 850000,
      rating: 4,
      location: "Hà Nội",
      beds: "1 giường đơn",
      guests: "1 khách",
      size: "25m²",
      category: "Business"
    },
    {
      id: 4,
      title: "Mountain Retreat Villa",
      description: "Villa nghỉ dưỡng trên núi với không gian thiên nhiên trong lành và view núi non hùng vĩ.",
      image: "https://images.unsplash.com/photo-1571896349842-33c89424de2d",
      price: 2500000,
      rating: 5,
      location: "Đà Lạt",
      beds: "2 giường đôi",
      guests: "4 khách",
      size: "80m²",
      category: "Villa"
    },
    {
      id: 5,
      title: "Luxury Presidential Suite",
      description: "Suite tổng thống với không gian cực kỳ sang trọng, phục vụ 24/7 và tiện nghi đẳng cấp.",
      image: "https://images.unsplash.com/photo-1582719478250-c89cae4dc85b",
      price: 5000000,
      rating: 5,
      location: "Hồ Chí Minh",
      beds: "1 giường king",
      guests: "2 khách",
      size: "120m²",
      category: "Presidential"
    },
    {
      id: 6,
      title: "Beachfront Bungalow",
      description: "Bungalow mặt biển với không gian mở, hồ bơi riêng và view biển tuyệt đẹp.",
      image: "https://images.unsplash.com/photo-1520250497591-112f2f40a3f4",
      price: 2200000,
      rating: 5,
      location: "Phú Quốc",
      beds: "1 giường đôi",
      guests: "2 khách",
      size: "60m²",
      category: "Beachfront"
    },
    {
      id: 7,
      title: "Modern Studio Apartment",
      description: "Studio hiện đại với thiết kế tối giản, phù hợp cho khách du lịch ngắn hạn.",
      image: "https://images.unsplash.com/photo-1586023492125-27b2c045efd7",
      price: 650000,
      rating: 4,
      location: "Đà Nẵng",
      beds: "1 giường đơn",
      guests: "1 khách",
      size: "20m²",
      category: "Studio"
    },
    {
      id: 8,
      title: "Family Garden Room",
      description: "Phòng gia đình với không gian rộng rãi, khu vực chơi cho trẻ em và vườn riêng.",
      image: "https://images.unsplash.com/photo-1611892440504-42a792e24d32",
      price: 1500000,
      rating: 4,
      location: "Hội An",
      beds: "2 giường đôi",
      guests: "4 khách",
      size: "50m²",
      category: "Family"
    }
  ], []);

  const toggleFavorite = useCallback((index) => {
    setFavorites(prev => {
      const newFavorites = new Set(prev);
      if (newFavorites.has(index)) {
        newFavorites.delete(index);
      } else {
        newFavorites.add(index);
      }
      return newFavorites;
    });
  }, []);

  const renderStars = useCallback((rating) => {
    return Array.from({ length: 5 }, (_, i) => (
      <FaStar
        key={i}
        size={12}
        className={i < rating ? "text-yellow-400" : "text-gray-300"}
      />
    ));
  }, []);

  const formatPrice = useCallback((price) => {
    return new Intl.NumberFormat('vi-VN', {
      style: 'currency',
      currency: 'VND'
    }).format(price);
  }, []);

  const carouselSettings = useMemo(() => ({
    autoplay: true,
    autoplaySpeed: 4000,
    infinite: true,
    speed: 500,
    slidesToShow: 2,
    slidesToScroll: 2,
    arrows: true,
    dots: true,
    beforeChange: (_, next) => setCurrentSlide(next),
    // Tối ưu performance
    lazyLoad: 'ondemand',
    adaptiveHeight: false,
    swipeToSlide: true,
    touchThreshold: 5,
    responsive: [
      {
        breakpoint: 1024,
        settings: {
          slidesToShow: 2,
          slidesToScroll: 2,
        }
      },
      {
        breakpoint: 768,
        settings: {
          slidesToShow: 1,
          slidesToScroll: 1,
        }
      }
    ]
  }), []);

  // Intersection Observer để lazy load
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect();
        }
      },
      { threshold: 0.1 }
    );

    if (carouselRef.current) {
      observer.observe(carouselRef.current);
    }

    return () => observer.disconnect();
  }, []);

  return (
    <div className="container mx-auto py-5">
      <div className="text-center mb-12">
        <h1 className="text-4xl font-bold text-gray-800 dark:text-white mb-4">
          {t('public.carousel.outstanding_rooms')}
        </h1>
        <p className="text-lg text-gray-600 dark:text-white max-w-2xl mx-auto">
          {t('public.carousel.description')}
        </p>
      </div>

      <div ref={carouselRef} className="relative w-full max-w-6xl mx-auto">
        {isVisible ? (
          <Carousel {...carouselSettings}>
            {listItems.map((item, index) => (
              <HotelCard
                key={item.id}
                item={item}
                index={index}
                favorites={favorites}
                toggleFavorite={toggleFavorite}
                renderStars={renderStars}
                formatPrice={formatPrice}
                t={t}
              />
            ))}
          </Carousel>
        ) : (
          <div className="h-96 flex items-center justify-center">
            <div className="animate-pulse bg-gray-200 rounded-lg w-full h-64"></div>
          </div>
        )}

        {/* Custom Dots */}
        <div className="flex justify-center mt-6 space-x-2">
          {listItems.map((_, index) => (
            <button
              key={index}
              className={`w-3 h-3 rounded-full transition-all duration-300 ${index === currentSlide
                ? 'bg-blue-600 scale-125'
                : 'bg-gray-300 hover:bg-gray-400'
                }`}
              onClick={() => setCurrentSlide(index)}
              aria-label={`Go to slide ${index + 1}`}
            />
          ))}
        </div>
      </div>

      <div className="mt-16 text-center">
        <h2 className="text-2xl font-bold text-gray-800 mb-6">
          {t('public.hero.outstanding_service')}
        </h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8 max-w-4xl mx-auto">
          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <FaWifi className="text-blue-600" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('public.hero.wifi_free')}</h3>
            <p className="text-gray-600">{t('public.hero.wifi_description')}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <FaSwimmingPool className="text-green-600" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('public.hero.swimming_pool')}</h3>
            <p className="text-gray-600">{t('public.hero.swimming_pool_description')}</p>
          </div>

          <div className="bg-white p-6 rounded-xl shadow-lg">
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-4 mx-auto">
              <FaParking className="text-purple-600" size={24} />
            </div>
            <h3 className="text-lg font-semibold text-gray-800 mb-2">{t('public.hero.parking_free')}</h3>
            <p className="text-gray-600">{t('public.hero.parking_description')}</p>
          </div>
        </div>
      </div>
    </div>

  );
}
export default CarouselCustom;
