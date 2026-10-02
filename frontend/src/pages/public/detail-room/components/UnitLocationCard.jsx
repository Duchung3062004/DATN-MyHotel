import { useTranslation } from 'react-i18next'
import { Card, Typography, Divider } from 'antd'
import { EnvironmentOutlined } from '@ant-design/icons'

const { Title, Text } = Typography

const UnitLocationCard = ({ room }) => {
    const { t } = useTranslation()

    const condoData = room?.hotel

    const nearbyPlaces = t('unit.detail.nearbyPlaces', { returnObjects: true })

    return (
        <Card className="shadow-lg bg-white dark:bg-gray-800 border-gray-200 dark:border-gray-700">
            <Title level={4} className="mb-4 text-gray-800 dark:text-gray-200">
                {t('unit.detail.location')}
            </Title>
            <div className="space-y-3">
                <div className="flex items-start gap-3">
                    <EnvironmentOutlined className="text-blue-600 mt-1" />
                    <div>
                        <Text strong className="block text-gray-800 dark:text-gray-200">{condoData?.name}</Text>
                        <Text className="text-gray-600 dark:text-gray-400 text-sm">
                            {condoData?.address}
                        </Text>
                    </div>
                </div>
                <Divider />
                <div className="text-sm text-gray-600 dark:text-gray-400">
                    <div className="mb-2">
                        <Text strong className="block mb-1 text-gray-800 dark:text-gray-200">
                            {t('unit.detail.nearby')}:
                        </Text>
                        <ul className="list-disc list-inside space-y-1 text-gray-600 dark:text-gray-400">
                            {Array.isArray(nearbyPlaces) && nearbyPlaces.map((place, index) => (
                                <li key={index}>{place}</li>
                            ))}
                        </ul>
                    </div>
                </div>
            </div>
        </Card>
    )
}

export default UnitLocationCard
