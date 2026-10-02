import { useTranslation } from 'react-i18next'
import { Typography, Row, Col, Card } from 'antd'
import { BUILDING } from '../../../../constants'
import { useStatAvailableUnits, useStatCondos, useStatUnits } from '../hooks'

const { Title, Paragraph } = Typography

const HeroSection = () => {
    const { t } = useTranslation()

    const { data: unitsData, isLoading: isLoadingUnits } = useStatUnits()
    const { data: condosData, isLoading: isLoadingCondos } = useStatCondos()
    const { data: availableUnitsData, isLoading: isLoadingAvailableUnits } = useStatAvailableUnits()

    return (
        <section className="relative min-h-[80vh] bg-linear-to-br from-blue-900 via-blue-700 to-blue-500 dark:from-gray-900 dark:via-gray-700 dark:to-gray-500 text-white overflow-hidden mt-20">
            {/* Four Corner Window Design */}
            <div className="absolute inset-0 overflow-hidden">
                {/* Four Corner Images with Window Effect */}
                <div className="absolute inset-0">
                    {/* Top Left Corner */}
                    <div
                        className="absolute top-0 left-0 w-1/2 h-1/2 bg-cover bg-center bg-no-repeat"
                        style={{
                            backgroundImage: `url(${BUILDING.BD_1})`,
                            filter: 'brightness(0.9) contrast(1.1) saturate(1.1)',
                            clipPath: 'polygon(0 0, calc(100% - 20px) 0, calc(100% - 20px) calc(100% - 20px), 0 calc(100% - 20px))'
                        }}
                    ></div>

                    {/* Top Right Corner */}
                    <div
                        className="absolute top-0 right-0 w-1/2 h-1/2 bg-cover bg-center bg-no-repeat"
                        style={{
                            backgroundImage: `url(${BUILDING.BD_2})`,
                            filter: 'brightness(0.9) contrast(1.1) saturate(1.1)',
                            clipPath: 'polygon(20px 0, 100% 0, 100% calc(100% - 20px), 20px calc(100% - 20px))'
                        }}
                    ></div>

                    {/* Bottom Left Corner */}
                    <div
                        className="absolute bottom-0 left-0 w-1/2 h-1/2 bg-cover bg-center bg-no-repeat"
                        style={{
                            backgroundImage: `url(${BUILDING.BD_3})`,
                            filter: 'brightness(0.9) contrast(1.1) saturate(1.1)',
                            clipPath: 'polygon(0 20px, calc(100% - 20px) 20px, calc(100% - 20px) 100%, 0 100%)'
                        }}
                    ></div>

                    {/* Bottom Right Corner */}
                    <div
                        className="absolute bottom-0 right-0 w-1/2 h-1/2 bg-cover bg-center bg-no-repeat"
                        style={{
                            backgroundImage: `url(${BUILDING.BD_4})`,
                            filter: 'brightness(0.9) contrast(1.1) saturate(1.1)',
                            clipPath: 'polygon(20px 20px, 100% 20px, 100% 100%, 20px 100%)'
                        }}
                    ></div>

                    {/* Center Window Frame Effect */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-40 h-40 bg-linear-to-br from-blue-900/80 to-blue-800/90 dark:from-gray-800/90 dark:to-gray-700/95 rounded-2xl shadow-2xl border-4 border-white/20 dark:border-gray-300/30 backdrop-blur-sm">
                        <div className="absolute inset-4 bg-linear-to-br from-blue-600/60 to-blue-700/70 dark:from-gray-600/70 dark:to-gray-500/80 rounded-xl"></div>
                        <div className="absolute inset-0 flex items-center justify-center">
                            <div className="text-center">
                                <div className="w-8 h-8 bg-white/30 dark:bg-gray-200/40 rounded-full mx-auto mb-2 animate-pulse"></div>
                                <div className="text-white/80 dark:text-gray-100/90 text-xs font-semibold">My Hotel</div>
                            </div>
                        </div>
                    </div>
                </div>

                {/* Window Frame Effects */}
                <div className="absolute inset-0">
                    {/* Corner Connectors */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        {/* Horizontal Lines */}
                        <div className="absolute top-0 left-0 w-40 h-px bg-linear-to-r from-transparent via-white/20 dark:via-gray-300/30 to-transparent"></div>
                        <div className="absolute bottom-0 left-0 w-40 h-px bg-linear-to-r from-transparent via-white/20 dark:via-gray-300/30 to-transparent"></div>
                        {/* Vertical Lines */}
                        <div className="absolute top-0 left-0 w-px h-40 bg-linear-to-b from-transparent via-white/20 dark:via-gray-300/30 to-transparent"></div>
                        <div className="absolute top-0 right-0 w-px h-40 bg-linear-to-b from-transparent via-white/20 dark:via-gray-300/30 to-transparent"></div>
                    </div>

                    {/* Corner Highlights */}
                    <div className="absolute top-0 left-0 w-20 h-20 bg-linear-to-br from-white/10 dark:from-gray-200/15 to-transparent"></div>
                    <div className="absolute top-0 right-0 w-20 h-20 bg-linear-to-bl from-white/10 dark:from-gray-200/15 to-transparent"></div>
                    <div className="absolute bottom-0 left-0 w-20 h-20 bg-linear-to-tr from-white/10 dark:from-gray-200/15 to-transparent"></div>
                    <div className="absolute bottom-0 right-0 w-20 h-20 bg-linear-to-tl from-white/10 dark:from-gray-200/15 to-transparent"></div>

                    {/* Floating Elements in Center */}
                    <div className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2">
                        <div className="absolute -top-8 left-1/2 transform -translate-x-1/2 w-2 h-2 bg-white/60 dark:bg-gray-200/70 rounded-full animate-bounce"></div>
                        <div className="absolute -bottom-8 left-1/2 transform -translate-x-1/2 w-1.5 h-1.5 bg-blue-300/70 dark:bg-blue-400/80 rounded-full animate-pulse"></div>
                        <div className="absolute top-1/2 -left-8 transform -translate-y-1/2 w-1.5 h-1.5 bg-cyan-300/60 dark:bg-cyan-400/70 rounded-full animate-bounce"></div>
                        <div className="absolute top-1/2 -right-8 transform -translate-y-1/2 w-1.5 h-1.5 bg-purple-300/70 dark:bg-purple-400/80 rounded-full animate-pulse"></div>
                    </div>
                </div>

                {/* Subtle Background Overlay */}
                <div className="absolute inset-0 bg-linear-to-br from-blue-900/10 via-transparent to-blue-800/15 dark:from-gray-900/20 dark:via-transparent dark:to-gray-800/25"></div>

                {/* Window Grid Pattern */}
                <div
                    className="absolute inset-0 opacity-10"
                    style={{
                        backgroundImage: `url(${BUILDING.BD_3})`
                    }}
                ></div>
            </div>

            <div className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-20">
                <div className="text-center">
                    {/* Main Title with Animation */}
                    <div className="mb-8">
                        <div className="relative inline-block">
                            {/* Trapezoid Background */}
                            <div
                                className="absolute inset-0 bg-linear-to-r from-blue-600/70 via-blue-500/30 to-cyan-400/65 dark:from-blue-500/30 dark:via-blue-400/40 dark:to-cyan-300/30 w-[130%] ms-[-100px]"
                                style={{
                                    clipPath: 'polygon(0% 0%, 90% 0%, 100% 100%, 10% 100%)'
                                }}
                            ></div>

                            {/* Title with linear Text */}
                            <Title level={1} className="relative z-10 text-6xl! md:text-8xl! font-bold! mb-6! animate-fade-in! bg-linear-to-r! from-[#bdb1ff]! via-blue-200! to-cyan-300! dark:from-gray-100! dark:via-blue-300! dark:to-cyan-400! bg-clip-text! text-transparent! leading-[117px]!">
                                {t('unit.hero.title')}
                            </Title>
                        </div>
                        <div className="w-32 h-1 bg-linear-to-r from-white to-blue-300 dark:from-gray-200 dark:to-gray-400 mx-auto rounded-full mb-8"></div>
                    </div>

                    <Paragraph className="flex justify-center text-xl! md:text-3xl! text-blue-100! dark:text-blue-900! mb-5! max-w-5xl! mx-auto! leading-relaxed! font-light!">
                        <p className='w-fit p-3 font-semibold rounded-3xl bg-linear-to-r from-blue-700 via-blue-400 to-cyan-500 dark:from-gray-100 dark:via-blue-300 dark:to-cyan-400'>
                            {t('unit.hero.subtitle')}
                        </p>
                    </Paragraph>

                    {/* Enhanced Stats Cards */}
                    <div className="grid grid-cols-2 md:grid-cols-4 gap-6 max-w-5xl mx-auto">
                        <div className="group">
                            <div className="bg-white/10 dark:bg-gray-800/20 backdrop-blur-md border border-white/20 dark:border-gray-600/30 rounded-2xl p-6 hover:bg-white/20 dark:hover:bg-gray-700/30 transition-all duration-300 hover:scale-105">
                                <Card className="stat-card" loading={isLoadingUnits}>
                                    <div className="text-4xl font-bold text-white dark:text-gray-100 mb-2 group-hover:text-blue-200 dark:group-hover:text-gray-300 transition-colors duration-300">
                                        {unitsData?.data?.pagination?.totalItems || 0}
                                    </div>
                                    <div className="text-blue-200 dark:text-gray-300 text-sm font-medium">
                                        {t('unit.rooms')}
                                    </div>
                                </Card>
                            </div>
                        </div>

                        <div className="group">
                            <div className="bg-white/10 dark:bg-gray-800/20 backdrop-blur-md border border-white/20 dark:border-gray-600/30 rounded-2xl p-6 hover:bg-white/20 dark:hover:bg-gray-700/30 transition-all duration-300 hover:scale-105">
                                <Card className="stat-card" loading={isLoadingCondos}>
                                    <div className="text-4xl font-bold text-white dark:text-gray-100 mb-2 group-hover:text-blue-200 dark:group-hover:text-gray-300 transition-colors duration-300">
                                        {condosData?.data?.pagination?.totalItems || 0}
                                    </div>
                                    <div className="text-blue-200 dark:text-gray-300 text-sm font-medium">
                                        {t('unit.building')}
                                    </div>
                                </Card>
                            </div>
                        </div>

                        <div className="group">
                            <div className="bg-white/10 dark:bg-gray-800/20 backdrop-blur-md border border-white/20 dark:border-gray-600/30 rounded-2xl p-6 hover:bg-white/20 dark:hover:bg-gray-700/30 transition-all duration-300 hover:scale-105">
                                <Card className="stat-card" loading={isLoadingAvailableUnits}>
                                    <div className="text-4xl font-bold text-white dark:text-gray-100 mb-2 group-hover:text-green-300 dark:group-hover:text-green-400 transition-colors duration-300">
                                        {availableUnitsData?.data?.pagination?.totalItems || 0}
                                    </div>
                                    <div className="text-green-200 dark:text-green-300 text-sm font-medium">
                                        {t('unit.status.available')}
                                    </div>
                                </Card>
                            </div>
                        </div>

                        <div className="group">
                            <div className="bg-white/10 dark:bg-gray-800/20 backdrop-blur-md border border-white/20 dark:border-gray-600/30 rounded-2xl p-6 hover:bg-white/20 dark:hover:bg-gray-700/30 transition-all duration-300 hover:scale-105">
                                <Card className="stat-card" loading={isLoadingUnits}>
                                    <div className="text-4xl font-bold text-white dark:text-gray-100 mb-2 group-hover:text-orange-300 dark:group-hover:text-orange-400 transition-colors duration-300">
                                        {(unitsData?.data?.pagination?.totalItems - availableUnitsData?.data?.pagination?.totalItems) || 0}
                                    </div>
                                    <div className="text-orange-200 dark:text-orange-300 text-sm font-medium">
                                        {t('unit.status.occupied')}
                                    </div>
                                </Card>
                            </div>
                        </div>
                    </div>

                    {/* Call to Action */}
                    <div className="mt-16">
                        <div className="inline-flex items-center gap-4 bg-white/10 backdrop-blur-md border border-white/20 rounded-full px-8 py-4">
                            <div className="w-3 h-3 bg-green-400 rounded-full animate-pulse"></div>
                            <span className="text-blue-100 font-medium">
                                {t('unit.hero.liveUpdate') || 'Live updates • New rooms added daily'}
                            </span>
                        </div>
                    </div>
                </div>
            </div>
        </section>
    )
}

export default HeroSection
