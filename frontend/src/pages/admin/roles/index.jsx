import React, { useState, useMemo } from 'react'
import { Card, Row, Col, Statistic, Table, Tag } from 'antd'
import { useTranslation } from 'react-i18next'
import { SafetyOutlined, CheckCircleOutlined, LockOutlined } from '@ant-design/icons'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { useGetRoles, useGetRoleStats } from './hooks'


const AdminRoles = () => {
    const { t } = useTranslation()
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)

    const { data, isLoading, isFetching } = useGetRoles({
        page,
        limit: pageSize,
    })
    const { data: stats, isLoading: isStatsLoading, isFetching: isStatsFetching } = useGetRoleStats()

    const roles = useMemo(() => data?.items ?? [], [data])
    const pagination = data?.pagination ?? null

    const columns = [
        { title: 'Role Name', dataIndex: 'name', key: 'name' },
        { title: 'Code', dataIndex: 'code', key: 'code', width: 160 },
        { title: 'Description', dataIndex: 'description', key: 'description' },
        {
            title: 'Users',
            key: 'userCount',
            width: 100,
            align: 'center',
            render: (_, record) => record.userCount ?? 0
        },
        {
            title: 'Type',
            key: 'type',
            width: 130,
            render: (_, record) => (
                <Tag color={record.isSystem ? 'geekblue' : 'default'}>
                    {record.isSystem ? 'System' : 'Custom'}
                </Tag>
            )
        },

    ]

    return (
        <>
            <PageMeta title={t('nav.roles')} />
            <PageHeader title={t('nav.roles')} />

            <Row gutter={[16, 16]} className="mb-6">
                <Col xs={24} sm={8}>
                    <Card className="bg-blue-50! dark:bg-blue-900/20! border border-blue-200! dark:border-blue-800! rounded-xl">
                        <Statistic loading={isStatsLoading || isStatsFetching} title="Total Roles" value={stats?.totalRoles ?? 0} prefix={<SafetyOutlined />} valueStyle={{ color: '#1890ff', fontWeight: 700 }} />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card className="bg-green-50! dark:bg-green-900/20! border border-green-200! dark:border-green-800! rounded-xl">
                        <Statistic loading={isStatsLoading || isStatsFetching} title="Active Roles" value={stats?.activeRoles ?? 0} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a', fontWeight: 700 }} />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card className="bg-purple-50! dark:bg-purple-900/20! border border-purple-200! dark:border-purple-800! rounded-xl">
                        <Statistic loading={isStatsLoading || isStatsFetching} title="System Roles" value={stats?.systemRoles ?? 0} prefix={<LockOutlined />} valueStyle={{ color: '#722ed1', fontWeight: 700 }} />
                    </Card>
                </Col>
            </Row>

            <Card className="rounded-xl shadow-sm">
                <Table
                    columns={columns}
                    dataSource={roles}
                    rowKey="id"
                    loading={isLoading || isFetching}
                    scroll={{ x: 950 }}
                    pagination={{
                        current: pagination?.currentPage || 1,
                        total: pagination?.totalItems || roles.length,
                        pageSize: pagination?.itemsPerPage || 10,
                        showSizeChanger: true,
                        pageSizeOptions: ['10', '20', '50'],
                        onChange: (newPage, newPageSize) => {
                            setPage(newPage)
                            setPageSize(newPageSize)
                        }
                    }}
                />
            </Card>
        </>
    )
}

export default AdminRoles
