import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { Card, Row, Col, Statistic, Table, Space, Button, Input, Tag, Popconfirm } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import { SearchOutlined, ReloadOutlined, ExportOutlined, PlusOutlined, EyeOutlined, EditOutlined, DeleteOutlined, TeamOutlined, CheckCircleOutlined, StopOutlined } from '@ant-design/icons'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import FilterSelect from '@components/select/FilterSelect'
import useDebounce from '@hooks/useDebounce'
import { exportRowsToExcel } from '@utils/excelExport'
import { useGetStaff, useGetStaffStats, useDeleteStaff } from './hooks'

const { Search } = Input

const AdminStaff = () => {
    const { t } = useTranslation()
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchText, setSearchText] = useState('')
    const [statusFilter, setStatusFilter] = useState('all')
    const debouncedSearchText = useDebounce(searchText)

    const { data, isLoading, isFetching, refetch } = useGetStaff({
        page,
        limit: pageSize,
        status: statusFilter !== 'all' ? statusFilter : undefined,
        search: debouncedSearchText.trim() || undefined
    })
    const { data: stats, isLoading: isStatsLoading, isFetching: isStatsFetching } = useGetStaffStats()
    const deleteMutation = useDeleteStaff()

    const staff = useMemo(() => data?.items ?? [], [data])
    const pagination = data?.pagination ?? null

    useEffect(() => {
        setPage(1)
    }, [debouncedSearchText, statusFilter])

    const handleDelete = useCallback((id) => {
        deleteMutation.mutate(id, {
            onSuccess: () => toast.success('Delete staff success'),
            onError: () => toast.error('Delete staff failed')
        })
    }, [deleteMutation])

    const handleExport = useCallback(() => {
        const exported = exportRowsToExcel({
            rows: staff,
            fileName: 'staff',
            sheetName: 'Staff',
            columns: [
                { header: 'Full Name', value: (item) => item.fullName || item.name || '' },
                { header: 'Email', value: (item) => item.email || '' },
                { header: 'Phone', value: (item) => item.phone || '' },
                { header: 'Position', value: (item) => item.position || '' },
                { header: 'Status', value: (item) => item.status || '' }
            ]
        })

        if (!exported) {
            toast.warning('No data to export')
            return
        }
        toast.success('Export success')
    }, [staff])

    const columns = [
        { title: 'Full Name', key: 'name', render: (_, record) => record.fullName || record.name || '' },
        { title: 'Email', dataIndex: 'email', key: 'email' },
        { title: 'Phone', dataIndex: 'phone', key: 'phone' },
        { title: 'Position', dataIndex: 'position', key: 'position' },
        {
            title: 'Status',
            key: 'status',
            render: (_, record) => (
                <Tag color={record.status === 'ACTIVE' ? 'success' : 'default'}>
                    {record.status || 'UNKNOWN'}
                </Tag>
            )
        },
        {
            title: 'Actions',
            key: 'actions',
            fixed: 'right',
            width: 150,
            render: (_, record) => (
                <Space>
                    <Button variant='solid' color='primary' icon={<EyeOutlined />} />
                    <Button variant='solid' color='orange' icon={<EditOutlined />} />
                    <Popconfirm title="Delete this staff?" onConfirm={() => handleDelete(record.id)}>
                        <Button variant='solid' color='danger' icon={<DeleteOutlined />} />
                    </Popconfirm>
                </Space>
            )
        }
    ]

    return (
        <>
            <PageMeta title={t('nav.staff')} />
            <PageHeader title={t('nav.staff')} />

            <Row gutter={[16, 16]} className="mb-6">
                <Col xs={24} sm={8}>
                    <Card className="bg-blue-50! dark:bg-blue-900/20! border border-blue-200! dark:border-blue-800! rounded-xl">
                        <Statistic loading={isStatsLoading || isStatsFetching} title="Total Staff" value={stats?.totalStaff ?? 0} prefix={<TeamOutlined />} valueStyle={{ color: '#1890ff', fontWeight: 700 }} />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card className="bg-green-50! dark:bg-green-900/20! border border-green-200! dark:border-green-800! rounded-xl">
                        <Statistic loading={isStatsLoading || isStatsFetching} title="Active Staff" value={stats?.activeStaff ?? 0} prefix={<CheckCircleOutlined />} valueStyle={{ color: '#52c41a', fontWeight: 700 }} />
                    </Card>
                </Col>
                <Col xs={24} sm={8}>
                    <Card className="bg-red-50! dark:bg-red-900/20! border border-red-200! dark:border-red-800! rounded-xl">
                        <Statistic loading={isStatsLoading || isStatsFetching} title="Inactive Staff" value={stats?.inactiveStaff ?? 0} prefix={<StopOutlined />} valueStyle={{ color: '#ff4d4f', fontWeight: 700 }} />
                    </Card>
                </Col>
            </Row>

            <Card className="rounded-xl shadow-sm">
                <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center mb-6 gap-4">
                    <div className="flex flex-col sm:flex-row gap-3 w-full lg:w-auto">
                        <Search
                            placeholder="Search staff"
                            allowClear
                            style={{ width: 300 }}
                            value={searchText}
                            onChange={(e) => setSearchText(e.target.value)}
                            prefix={<SearchOutlined />}
                        />
                        <FilterSelect
                            placeholder="Status"
                            style={{ width: 160 }}
                            value={statusFilter}
                            onChange={setStatusFilter}
                            options={[
                                { value: 'all', label: 'All' },
                                { value: 'ACTIVE', label: 'Active' },
                                { value: 'INACTIVE', label: 'Inactive' }
                            ]}
                        />
                    </div>
                    <Space wrap>
                        <Button variant='outlined' color='primary' icon={<ReloadOutlined spin={isFetching} />} onClick={refetch} loading={isFetching}>
                            Refresh
                        </Button>
                        <Button variant='outlined' color='purple' icon={<ExportOutlined />} onClick={handleExport}>
                            Export
                        </Button>
                        <Button variant='solid' color='primary' icon={<PlusOutlined />}>
                            Create
                        </Button>
                    </Space>
                </div>

                <Table
                    columns={columns}
                    dataSource={staff}
                    rowKey="id"
                    loading={isLoading || isFetching}
                    scroll={{ x: 900 }}
                    pagination={{
                        current: pagination?.currentPage || 1,
                        total: pagination?.totalItems || staff.length,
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

export default AdminStaff
