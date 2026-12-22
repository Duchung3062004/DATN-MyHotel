import { useTranslation } from 'react-i18next'
import { Typography, Row, Col, Button, Card, Pagination, Input, Select } from 'antd'
import { ApartmentOutlined } from '@ant-design/icons'
import UnitCard from './UnitCard'
import LoadingBox from '@components/ui/LoadingBox'
import { FaBuilding, FaHotel, FaLayerGroup, FaUserFriends, FaBed } from 'react-icons/fa'

const { Title, Paragraph, Text } = Typography

const ResultsSection = ({ availableUnits, checkIn, checkOut, isLoading, pagination, totalItems, onPaginationChange, onClearFilters, hotels, tempFilters, onTempFilterChange, onApplyFilters, }) => {
    const { t } = useTranslation()

    const getActiveFiltersCount = () => {
        return Object.entries(tempFilters).filter(([key, value]) => {
            if (key === 'status') {
                return value !== 'AVAILABLE'
            }
            return value !== ''
        }).length
    }

    const hotelItems = hotels?.data?.items || hotels?.data?.hotels || []

    return (
        <>
            {/* Unified Filter and rooms Layout */}
            <div id="rooms-results-section" className="max-w-screen-2xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
                <Row gutter={[24, 24]}>
                    {/* Left Column - rooms List */}
                    <Col xs={24} lg={15}>
                        <div className="space-y-4">
                            {availableUnits?.length > 0 && availableUnits.map((unit) => (
                                <div key={unit?.id} className="group">
                                    <div className="transform transition-all duration-300 group-hover:scale-[1.01] group-hover:shadow-lg">
                                        <UnitCard
                                            unit={unit}
                                            checkIn={checkIn}
                                            checkOut={checkOut}
                                        />
                                    </div>
                                </div>
                            ))}

                            {!availableUnits?.length && !isLoading && (
                                <section className="py-20 bg-linear-to-b from-white to-gray-50 dark:from-gray-900 dark:to-gray-800">
                                    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
                                        <div className="text-center py-20">
                                            <div className="max-w-lg mx-auto">
                                                <div className="mb-8">
                                                    <div className="w-32 h-32 bg-linear-to-br from-blue-100 to-blue-200 dark:from-blue-900 dark:to-blue-800 rounded-full flex items-center justify-center mx-auto mb-6">
                                                        <ApartmentOutlined className="text-6xl text-blue-500 dark:text-blue-400" />
                                                    </div>
                                                    <Title level={3} className="text-gray-800 dark:text-gray-200 mb-4">
                                                        {t('unit.noUnits')}
                                                    </Title>
                                                    <div className="w-24 h-1 bg-linear-to-r from-blue-500 to-blue-600 mx-auto rounded-full mb-6"></div>
                                                    <Paragraph className="text-gray-600 dark:text-gray-400 text-lg leading-relaxed">
                                                        {t('unit.noUnitsDesc')}
                                                    </Paragraph>
                                                </div>

                                                <div className="space-y-4">
                                                    <Button
                                                        type="primary"
                                                        size="large"
                                                        onClick={onClearFilters}
                                                        className="bg-blue-600 hover:bg-blue-700 border-blue-600 shadow-lg hover:shadow-xl transition-all duration-300 px-8 py-4 h-auto text-lg"
                                                    >
                                                        {t('unit.filters.clearFilters')}
                                                    </Button>

                                                    <div className="text-sm text-gray-500 dark:text-gray-500">
                                                        {t('unit.tryDifferentSearch')}
                                                    </div>
                                                </div>
                                            </div>
                                        </div>
                                    </div>
                                </section>
                            )}

                            {isLoading && (
                                <div className="flex justify-center items-center h-[50vh]">
                                    <LoadingBox />
                                </div>
                            )}
                        </div>

                        {/* Pagination */}
                        <div className="text-center mt-12">
                            <div className="bg-white dark:bg-gray-800 rounded-xl p-4 shadow-lg inline-block">
                                <Pagination
                                    current={pagination?.current}
                                    pageSize={pagination?.pageSize}
                                    total={totalItems}
                                    onChange={onPaginationChange}
                                    size="large"
                                    className="pagination-custom"
                                />
                            </div>
                        </div>
                    </Col>

                    {/* Right Column - Compact Filter */}
                    <Col xs={24} lg={9}>
                        <div className="sticky top-24">
                            <Card className="shadow-2xl border-0 bg-linear-to-br from-white to-blue-50/30 dark:from-gray-800 dark:to-gray-900 overflow-hidden">
                                {/* Header */}
                                <div className="bg-linear-to-r from-blue-500 to-blue-700 text-white p-4 rounded-2xl">
                                    <Title level={4} className="text-white! mb-1! text-lg!">
                                        🔍 {t('unit.filters.refineSearch')}
                                    </Title>
                                </div>

                                <div className="p-4 space-y-4">

                                    {/* Building Filter */}
                                    <div>
                                        <div className="flex items-center gap-2 mb-2">
                                            <div className="w-2 h-2 bg-blue-500 rounded-full"></div>
                                            <FaBuilding className="text-blue-500 dark:text-blue-300 text-lg" />
                                            <Text className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                {t('unit.building')}
                                            </Text>
                                        </div>
                                        <div className="space-y-1 grid grid-cols-2 gap-2">
                                            <label className="flex items-center p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors cursor-pointer group">
                                                <input
                                                    type="radio"
                                                    name="building"
                                                    className="w-4 h-4 text-blue-600"
                                                    checked={!tempFilters.hotelId}
                                                    onChange={() => onTempFilterChange('hotelId', '')}
                                                />
                                                <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 transition-colors">
                                                    {t('common.all')}
                                                </span>
                                            </label>
                                            {hotelItems?.slice(0, 4).map((building) => (
                                                <label key={building.id} className="flex items-center p-2 rounded-lg hover:bg-blue-50 dark:hover:bg-blue-900/20 transition-colors cursor-pointer group">
                                                    <input
                                                        type="radio"
                                                        name="building"
                                                        className="w-4 h-4 text-blue-600"
                                                        checked={tempFilters.hotelId === building.id}
                                                        onChange={() => onTempFilterChange('hotelId', building.id)}
                                                    />
                                                    <span className="ml-2 text-sm text-gray-700 dark:text-gray-300 group-hover:text-blue-600 transition-colors">
                                                        {building.name}
                                                    </span>
                                                </label>
                                            ))}
                                        </div>
                                    </div>

                                    <div className="grid grid-cols-2 gap-2">
                                        {/* <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-2 h-2 bg-purple-500 rounded-full"></div>
                                                <FaHotel className="text-purple-500 dark:text-purple-300 text-lg" />
                                                <Text className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                    {t('unit.filters.roomNumber')}
                                                </Text>
                                            </div>
                                            <Input
                                                placeholder={t('unit.filters.roomNumberPlaceholder')}
                                                value={tempFilters.number}
                                                onChange={(e) => onTempFilterChange('number', e.target.value)}
                                                size="small"
                                            />
                                        </div> */}
                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-2 h-2 bg-cyan-500 rounded-full"></div>
                                                <FaLayerGroup className="text-cyan-500 dark:text-cyan-300 text-lg" />
                                                <Text className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                    {t('unit.filters.floor')}
                                                </Text>
                                            </div>
                                            <Input
                                                placeholder={t('unit.filters.floorPlaceholder')}
                                                value={tempFilters.floor}
                                                onChange={(e) => onTempFilterChange('floor', e.target.value)}
                                                size="small"
                                            />
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                                                <FaUserFriends className="text-green-500 dark:text-green-300 text-lg" />
                                                <Text className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                    {t('unit.filters.capacity')}
                                                </Text>
                                            </div>
                                            <Input
                                                placeholder={t('unit.filters.capacityPlaceholder')}
                                                value={tempFilters.capacity}
                                                onChange={(e) => onTempFilterChange('capacity', e.target.value)}
                                                size="small"
                                                type="number"
                                            />
                                        </div>

                                        {/* <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-2 h-2 bg-orange-500 rounded-full"></div>
                                                <Text className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                    {t('unit.filters.status')}
                                                </Text>
                                            </div>
                                            <Select
                                                value={tempFilters.status || undefined}
                                                onChange={(value) => onTempFilterChange('status', value || '')}
                                                placeholder={t('unit.filters.statusPlaceholder')}
                                                size="small"
                                                className="w-full"
                                                allowClear
                                                options={[
                                                    { value: 'AVAILABLE', label: t('unit.status.available') },
                                                    { value: 'OCCUPIED', label: t('unit.status.occupied') },
                                                    { value: 'MAINTENANCE', label: t('unit.status.maintenance') }
                                                ]}
                                            />
                                        </div> */}

                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-2 h-2 bg-indigo-500 rounded-full"></div>
                                                <FaBed className="text-indigo-500 dark:text-indigo-300 text-lg" />
                                                <Text className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                    {t('unit.filters.bedSingle')}
                                                </Text>
                                            </div>
                                            <Input
                                                placeholder={t('unit.filters.bedSinglePlaceholder')}
                                                value={tempFilters.bedSingle}
                                                onChange={(e) => onTempFilterChange('bedSingle', e.target.value)}
                                                size="small"
                                                type="number"
                                            />
                                        </div>

                                        <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-2 h-2 bg-teal-500 rounded-full"></div>
                                                <FaBed className="text-teal-500 dark:text-teal-300 text-lg" />
                                                <Text className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                    {t('unit.filters.bedDouble')}
                                                </Text>
                                            </div>
                                            <Input
                                                placeholder={t('unit.filters.bedDoublePlaceholder')}
                                                value={tempFilters.bedDouble}
                                                onChange={(e) => onTempFilterChange('bedDouble', e.target.value)}
                                                size="small"
                                                type="number"
                                            />
                                        </div>

                                        {/* <div>
                                            <div className="flex items-center gap-2 mb-2">
                                                <div className="w-2 h-2 bg-yellow-500 rounded-full"></div>
                                                <Text className="text-gray-800 dark:text-gray-200 font-medium text-sm">
                                                    {t('unit.filters.hasBalcony')}
                                                </Text>
                                            </div>
                                            <Select
                                                value={tempFilters.hasBalcony || undefined}
                                                onChange={(value) => onTempFilterChange('hasBalcony', value || '')}
                                                placeholder={t('unit.filters.hasBalconyPlaceholder')}
                                                size="small"
                                                className="w-full"
                                                allowClear
                                                options={[
                                                    { value: 'true', label: t('common.yes') },
                                                    { value: 'false', label: t('common.no') }
                                                ]}
                                            />
                                        </div> */}
                                    </div>



                                    {/* Action Buttons */}
                                    <div className="pt-3 border-t border-gray-200 dark:border-gray-700 grid grid-cols-2 gap-2">
                                        <Button
                                            type="primary"
                                            onClick={onApplyFilters}
                                            className="w-full bg-blue-600 hover:bg-blue-700 border-blue-600 shadow-md hover:shadow-lg transition-all duration-300 text-white"
                                            size="middle"
                                        >
                                            ✅ {t('unit.filters.apply')}
                                        </Button>

                                        <Button
                                            onClick={onClearFilters}
                                            disabled={getActiveFiltersCount() === 0}
                                            className="w-full bg-red-600 hover:bg-red-500! dark:bg-red-800/30 dark:hover:bg-red-600/30! text-red-50 hover:text-red-100! border-red-300! hover:border-red-400! shadow-md hover:shadow-lg transition-all duration-300"
                                            size="middle"
                                        >
                                            🗑️ {t('unit.filters.reset')}
                                        </Button>
                                    </div>
                                </div>
                            </Card>
                        </div>
                    </Col>
                </Row>
            </div>
        </>
    )
}

export default ResultsSection
