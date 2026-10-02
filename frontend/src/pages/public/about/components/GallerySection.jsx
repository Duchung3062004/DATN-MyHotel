import React from 'react'
import { useTranslation } from 'react-i18next'
import { Typography } from 'antd'

const { Title, Paragraph } = Typography

const GallerySection = () => {
    const { t } = useTranslation()

    const images = [
        'https://images.unsplash.com/photo-1566073771259-6a8506099945?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1571896349842-33c89424de2d?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1582719478250-c89cae4dc85b?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1551882547-ff40c63fe5fa?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1520250497591-112f2f40a3f4?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1445019980597-93fa8acb246c?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1611892440504-42a792e24d32?w=400&h=400&fit=crop',
        'https://images.unsplash.com/photo-1578683010236-d716f9a3f461?w=400&h=400&fit=crop'
    ]

    return (
        <section className="py-20 bg-gray-50 dark:bg-gray-900">
            <div className="container mx-auto px-4">
                <div className="text-center mb-14">
                    <div className="inline-block px-4 py-1.5 bg-amber-100 dark:bg-amber-900/30 text-amber-600 dark:text-amber-400 rounded-full text-sm font-semibold mb-4">
                        {t('public.about.gallery.badge')}
                    </div>
                    <Title level={2} className="text-3xl! md:text-4xl! font-bold! text-gray-900! dark:text-white! mb-4!">
                        {t('public.about.gallery.title')}
                    </Title>
                    <Paragraph className="text-lg text-gray-600 dark:text-gray-400 max-w-2xl mx-auto">
                        {t('public.about.gallery.subtitle')}
                    </Paragraph>
                </div>

                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                    {images.map((image, index) => (
                        <div
                            key={index}
                            className="group relative aspect-square rounded-2xl overflow-hidden shadow-md hover:shadow-xl transition-shadow duration-300"
                        >
                            <img
                                src={image}
                                alt={`Gallery ${index + 1}`}
                                className="w-full h-full object-cover transform group-hover:scale-110 transition-transform duration-500"
                            />
                            <div className="absolute inset-0 bg-linear-to-t from-black/60 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                        </div>
                    ))}
                </div>
            </div>
        </section>
    )
}

export default GallerySection
