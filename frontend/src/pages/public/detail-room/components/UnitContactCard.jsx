import { useTranslation } from 'react-i18next'
import { Card, Typography, Button, Divider } from 'antd'
import { PhoneOutlined, CheckCircleOutlined, ClockCircleOutlined } from '@ant-design/icons'

const { Title } = Typography

const UnitContactCard = ({ onContactClick }) => {
    const { t } = useTranslation()

    return (
        <Card className="!mb-8 !shadow-lg bg-white dark:bg-gray-800">
            <div className="text-center">
                <Title level={4} className="mb-4 text-blue-900 dark:text-blue-100">
                    {t('unit.detail.contact')}
                </Title>
                <div className="space-y-4">
                    <Button
                        type="primary"
                        size="large"
                        icon={<PhoneOutlined />}
                        onClick={onContactClick}
                        className="w-full bg-blue-600 hover:bg-blue-700 border-blue-600 h-12 text-lg font-semibold"
                    >
                        {t('unit.detail.contactNow')}
                    </Button>
                    <Button
                        size="large"
                        className="w-full border-blue-600 text-blue-600 hover:bg-blue-50 dark:hover:bg-blue-900/20 dark:text-blue-400 dark:border-blue-400 h-12 text-lg font-semibold"
                    >
                        {t('unit.detail.scheduleVisit')}
                    </Button>
                </div>
                <Divider />
                <div className="text-sm text-gray-600 dark:text-gray-400">
                    <div className="flex items-center justify-center gap-2 mb-2">
                        <CheckCircleOutlined className="text-green-500" />
                        <span>{t('unit.contact.available24h')}</span>
                    </div>
                    <div className="flex items-center justify-center gap-2">
                        <ClockCircleOutlined className="text-blue-500" />
                        <span>{t('unit.contact.responseTime')}: {t('unit.contact.within1hour')}</span>
                    </div>
                </div>
            </div>
        </Card>
    )
}

export default UnitContactCard
