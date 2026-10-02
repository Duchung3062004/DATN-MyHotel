import React from 'react'
import { Alert, Button, Col, Row, Spin } from 'antd'
import { useTranslation } from 'react-i18next'
import PageHeader from '@components/admin/PageHeader'
import {
    BookingPipelineCard,
    BookingStatusPieChart,
    DashboardStatCards,
    FinancialSummaryCard,
    LowInventoryTable,
    RecentBookingsTable,
    RevenueTrendChart,
    RoomOccupancyCard
} from './components'
import { useAdminDashboard } from './hooks'

const AdminDashboard = () => {
    const { t } = useTranslation()
    const {
        overview,
        revenueChart,
        bookingStatusChart,
        recentBookings,
        expenseSummary,
        lowInventory,
        isLoading,
        isError,
        refetchAll
    } = useAdminDashboard()

    return (
        <>
            <PageHeader title={t('admin.dashboard.title')} description={t('admin.dashboard.description')} />

            <Spin spinning={isLoading}>
                <div className="flex flex-col gap-6">
                    {isError ? (
                        <Alert
                            type="error"
                            showIcon
                            message={t('admin.dashboard.messages.loadError')}
                            action={
                                <Button size="small" type="primary" onClick={() => refetchAll()}>
                                    {t('admin.dashboard.messages.retry')}
                                </Button>
                            }
                        />
                    ) : null}

                    <DashboardStatCards overview={overview.data} />

                    <Row gutter={[24, 24]}>
                        <Col xs={24} xl={16}>
                            <RevenueTrendChart chartData={revenueChart.data} />
                        </Col>
                        <Col xs={24} xl={8}>
                            <BookingStatusPieChart chartData={bookingStatusChart.data} />
                        </Col>
                    </Row>

                    <Row gutter={[24, 24]}>
                        <Col xs={24} md={12} xl={8}>
                            <RoomOccupancyCard rooms={overview.data?.rooms} />
                        </Col>
                        <Col xs={24} md={12} xl={8}>
                            <BookingPipelineCard bookings={overview.data?.bookings} />
                        </Col>
                        <Col xs={24} xl={8}>
                            <FinancialSummaryCard summary={expenseSummary.data} />
                        </Col>
                    </Row>

                    <Row gutter={[24, 24]}>
                        <Col xs={24} xl={15}>
                            <RecentBookingsTable items={recentBookings.data?.items} />
                        </Col>
                        <Col xs={24} xl={9}>
                            <LowInventoryTable items={lowInventory.data?.items} />
                        </Col>
                    </Row>
                </div>
            </Spin>
        </>
    )
}

export default AdminDashboard
