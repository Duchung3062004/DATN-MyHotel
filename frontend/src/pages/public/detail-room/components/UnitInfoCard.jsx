import { useTranslation } from 'react-i18next'
import { Card, Typography, Tag } from 'antd'

const { Title, Text } = Typography

const UnitInfoCard = ({ room }) => {
    const { t } = useTranslation()

    const unitData = room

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

    return (
        <Card className="mb-8 shadow-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <Title level={4} className="mb-4 text-gray-800 dark:text-gray-200">
                {t('unit.detail.unitInfo')}
            </Title>
            <div className="space-y-3">
                <div className="flex justify-between">
                    <Text className="text-gray-600 dark:text-gray-400">{t('unit.detail.floor')}:</Text>
                    <Text strong className="text-gray-800 dark:text-gray-200">{unitData?.floor}</Text>
                </div>
                <div className="flex justify-between">
                    <Text className="text-gray-600 dark:text-gray-400">{t('unit.detail.building')}:</Text>
                    <Text strong className="text-gray-800 dark:text-gray-200">{unitData?.hotel?.name}</Text>
                </div>
                <div className="flex justify-between">
                    <Text className="text-gray-600 dark:text-gray-400">{t('unit.detail.unitNumber')}:</Text>
                    <Text strong className="text-gray-800 dark:text-gray-200">{unitData?.number}</Text>
                </div>
                <div className="flex justify-between">
                    <Text className="text-gray-600 dark:text-gray-400">{t('unit.detail.capacity')}:</Text>
                    <Text strong className="text-gray-800 dark:text-gray-200">{unitData?.capacity ?? 0}</Text>
                </div>
                <div className="flex justify-between">
                    <Text className="text-gray-600 dark:text-gray-400">{t('unit.detail.status')}:</Text>
                    <Tag color={getStatusColor(unitData?.status)}>
                        {getStatusText(unitData?.status)}
                    </Tag>
                </div>
            </div>
        </Card>
    )
}

export default UnitInfoCard
