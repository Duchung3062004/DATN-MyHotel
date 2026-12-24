import { useTranslation } from 'react-i18next'
import { Carousel, Typography, Button } from 'antd'
import { LeftOutlined, RightOutlined } from '@ant-design/icons'
import { useRef } from 'react'
import { BUILDING } from '@constants'

const { Title } = Typography

const UnitGallery = ({ unit }) => {
    const { t } = useTranslation()
    const carouselRef = useRef()

    const next = () => {
        carouselRef.current?.next()
    }

    const prev = () => {
        carouselRef.current?.prev()
    }


    const sortedImages = [...(unit?.images || [])].sort((a, b) => a.displayOrder - b.displayOrder)

    if (!sortedImages.length) sortedImages.push({ imageURL: BUILDING.ROOMDEFAULT })

    return (
        <div className="relative">
            <Carousel
                ref={carouselRef}
                autoplay
                autoplaySpeed={4000}
                effect="fade"
                dots={{ className: 'custom-dots' }}
                className="rounded-2xl overflow-hidden shadow-2xl"
            >
                {sortedImages.map((media, index) => (
                    <div key={index} className="relative">
                        <div className="relative w-full aspect-video">
                            <img
                                src={media.imageURL}
                                alt={`${unit.number} - Image ${index + 1}`}
                                className="absolute inset-0 w-full h-full object-cover"
                                onError={(e) => { if (e.currentTarget.getAttribute('src') !== BUILDING.ROOMDEFAULT) e.currentTarget.src = BUILDING.ROOMDEFAULT }}
                            />
                        </div>
                        <div className="absolute bottom-4 left-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1">
                            <span className="text-white text-sm font-medium">
                                {index + 1} / {sortedImages.length}
                            </span>
                        </div>
                    </div>
                ))}
            </Carousel>

            {/* Navigation Buttons */}
            <Button
                type="primary"
                shape="circle"
                icon={<LeftOutlined />}
                onClick={prev}
                className="absolute left-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 border-white/30 text-white backdrop-blur-sm shadow-lg z-10"
                size="large"
            />
            <Button
                type="primary"
                shape="circle"
                icon={<RightOutlined />}
                onClick={next}
                className="absolute right-4 top-1/2 transform -translate-y-1/2 bg-white/20 hover:bg-white/30 border-white/30 text-white backdrop-blur-sm shadow-lg z-10"
                size="large"
            />

            {/* Gallery Info */}
            <div className="absolute top-4 right-4 bg-black/50 backdrop-blur-sm rounded-lg px-3 py-1">
                <span className="text-white text-sm font-medium">
                    {t('unit.detail.gallery')} ( {sortedImages.length} )
                </span>
            </div>
        </div>
    )
}

export default UnitGallery
