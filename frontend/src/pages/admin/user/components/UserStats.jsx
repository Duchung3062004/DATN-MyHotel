import React from 'react'
import { Row, Col, Card, Statistic } from 'antd'
import { useTranslation } from 'react-i18next'
import {
    UserOutlined,
    CheckCircleOutlined,
    TeamOutlined,
    SafetyOutlined
} from '@ant-design/icons'

const UserStats = ({ users = [], loading = false }) => {
    const { t } = useTranslation()

    const totalUsers = users.length
    const adminUsers = users.filter((user) => user?.role?.name === 'Admin').length
    const staffUsers = users.filter((user) => user?.role?.name === 'Staff').length
    const customerUsers = users.filter((user) => user?.role?.name === 'Customer').length

    const statsData = [
        {
            title: t('admin.users.stats.total'),
            value: totalUsers,
            prefix: <UserOutlined />,
            color: '#1890ff',
            bg: 'bg-blue-50! dark:bg-blue-900/20!',
            border: 'border-blue-200! dark:border-blue-800!'
        },
        {
            title: t('admin.users.stats.admins'),
            value: adminUsers,
            prefix: <SafetyOutlined />,
            color: '#52c41a',
            bg: 'bg-green-50! dark:bg-green-900/20!',
            border: 'border-green-200! dark:border-green-800!'
        },
        {
            title: t('admin.users.stats.staff'),
            value: staffUsers,
            prefix: <TeamOutlined />,
            color: '#722ed1',
            bg: 'bg-purple-50! dark:bg-purple-900/20!',
            border: 'border-purple-200! dark:border-purple-800!'
        },
        {
            title: t('admin.users.stats.customers'),
            value: customerUsers,
            prefix: <CheckCircleOutlined />,
            color: '#faad14',
            bg: 'bg-amber-50! dark:bg-amber-900/20!',
            border: 'border-amber-200! dark:border-amber-800!'
        }
    ]

    return (
        <Row gutter={[16, 16]} className="mb-6">
            {statsData.map((stat, index) => (
                <Col xs={24} sm={6} key={index}>
                    <Card className={`${stat.bg} border ${stat.border} rounded-xl`}>
                        <Statistic
                            loading={loading}
                            title={stat.title}
                            value={stat.value}
                            prefix={stat.prefix}
                            valueStyle={{ color: stat.color, fontWeight: 700 }}
                        />
                    </Card>
                </Col>
            ))}
        </Row>
    )
}

export default UserStats
