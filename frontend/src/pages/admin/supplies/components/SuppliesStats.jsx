import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { InboxOutlined, DatabaseOutlined, SwapOutlined } from '@ant-design/icons'
import { useTranslation } from 'react-i18next'

const SuppliesStats = ({ itemStats, inventoryStats, transactionStats, loadingStates }) => {
    const { t } = useTranslation()
    const totalMovements = transactionStats?.totalTransactions ?? 0

    return (
        <Row gutter={[16, 16]} className="mb-6">
            <Col xs={24} sm={8}>
                <Card className="bg-blue-50! dark:bg-blue-900/20! border border-blue-200! dark:border-blue-800! rounded-xl">
                    <Statistic
                        loading={loadingStates?.item}
                        title={t('warehouse.stats.supplyItems')}
                        value={itemStats?.totalItems ?? 0}
                        prefix={<InboxOutlined />}
                        valueStyle={{ color: '#1890ff', fontWeight: 700 }}
                    />
                </Card>
            </Col>
            <Col xs={24} sm={8}>
                <Card className="bg-green-50! dark:bg-green-900/20! border border-green-200! dark:border-green-800! rounded-xl">
                    <Statistic
                        loading={loadingStates?.inventory}
                        title={t('warehouse.stats.inventoryRecords')}
                        value={inventoryStats?.totalQuantity ?? 0}
                        prefix={<DatabaseOutlined />}
                        valueStyle={{ color: '#52c41a', fontWeight: 700 }}
                    />
                </Card>
            </Col>
            <Col xs={24} sm={8}>
                <Card className="bg-purple-50! dark:bg-purple-900/20! border border-purple-200! dark:border-purple-800! rounded-xl">
                    <Statistic
                        loading={loadingStates?.movement}
                        title={t('warehouse.stats.movements')}
                        value={totalMovements}
                        prefix={<SwapOutlined />}
                        valueStyle={{ color: '#722ed1', fontWeight: 700 }}
                    />
                </Card>
            </Col>
        </Row>
    )
}

export default SuppliesStats
