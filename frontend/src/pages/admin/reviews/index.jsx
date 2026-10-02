import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { exportRowsToExcel } from '@utils/excelExport'
import useDebounce from '../../../hooks/useDebounce'
import { ReviewStats, ReviewToolbar, ReviewTable, ReviewDetailModal, ReviewFormDrawer } from './components'
import { useGetReviews, useCreateReview } from './hooks'

const AdminReviews = () => {
    const { t } = useTranslation()

    // Pagination & filters
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchText, setSearchText] = useState('')
    const [ratingFilter, setRatingFilter] = useState('all')
    const [hotelFilter, setHotelFilter] = useState(undefined)
    const [isRefreshing, setIsRefreshing] = useState(false)
    const debouncedSearchText = useDebounce(searchText)

    // Modals
    const [selectedReview, setSelectedReview] = useState(null)
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)

    // Drawer
    const [isDrawerVisible, setIsDrawerVisible] = useState(false)
    const [editingReview, setEditingReview] = useState(null)

    // Fetch data
    const { data, isLoading, isFetching, refetch } = useGetReviews({
        page,
        limit: pageSize,
        hotelId: hotelFilter,
        rating: ratingFilter !== 'all' ? Number(ratingFilter) : undefined,
        search: debouncedSearchText.trim() || undefined
    })

    // Mutations
    const createMutation = useCreateReview()

    const reviews = useMemo(() => data?.items ?? [], [data])
    const pagination = data?.pagination ?? null

    useEffect(() => {
        setPage(1)
    }, [debouncedSearchText, ratingFilter, hotelFilter])

    // --- CRUD Handlers ---

    const handleDrawerClose = useCallback(() => {
        setIsDrawerVisible(false)
        setEditingReview(null)
    }, [])

    const handleFormSubmit = useCallback((values) => {

        createMutation.mutate(values, {
            onSuccess: () => {
                toast.success(t('admin.reviews.messages.createSuccess'))
                handleDrawerClose()
            },
            onError: () => {
                toast.error(t('admin.reviews.messages.createError'))
            }
        })
    }, [createMutation, handleDrawerClose, t])

    const handleViewDetail = useCallback((review) => {
        setSelectedReview(review)
        setIsDetailModalVisible(true)
    }, [])

    const handlePageChange = useCallback((newPage, newPageSize) => {
        setPage(newPage)
        setPageSize(newPageSize)
    }, [])

    const handleRefresh = useCallback(async () => {
        setIsRefreshing(true)
        try {
            await refetch()
        } finally {
            setIsRefreshing(false)
        }
    }, [refetch])

    const handleExport = useCallback(() => {
        const exported = exportRowsToExcel({
            rows: reviews,
            fileName: 'reviews',
            sheetName: 'Reviews',
            columns: [
                { header: t('admin.reviews.table.reviewer'), value: (item) => item.user?.fullName || '' },
                { header: t('admin.reviews.table.email', 'Email'), value: (item) => item.user?.email || '' },
                { header: t('admin.reviews.table.rating'), value: (item) => item.rating },
                { header: t('admin.reviews.table.comment'), value: (item) => item.comment || '' },
                { header: t('admin.reviews.table.hotel'), value: (item) => item.booking?.room?.hotel?.name || '' },
                { header: t('admin.reviews.table.room', 'Room'), value: (item) => item.booking?.room?.number || '' },
                { header: t('admin.reviews.table.createdAt'), value: (item) => item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '' }
            ]
        })

        if (!exported) {
            toast.warning(t('admin.reviews.messages.noDataExport', 'Khong co du lieu de xuat'))
            return
        }

        toast.success(t('admin.reviews.messages.exportSuccess', 'Xuat du lieu thanh cong'))
    }, [reviews, t])

    const isMutating = createMutation.isPending
    const isTableLoading = isLoading || isFetching
    const isRefreshLoading = isRefreshing || isFetching

    return (
        <>
            <PageMeta title={t('admin.reviews.title')} />
            <PageHeader
                title={t('admin.reviews.title')}
            // subtitle={t('admin.reviews.description')}
            />

            {/* Stats */}
            <ReviewStats />

            {/* Main Table Card */}
            <Card className="rounded-xl shadow-sm">
                <ReviewToolbar
                    searchText={searchText}
                    setSearchText={setSearchText}
                    ratingFilter={ratingFilter}
                    setRatingFilter={setRatingFilter}
                    hotelFilter={hotelFilter}
                    setHotelFilter={setHotelFilter}
                    onRefresh={handleRefresh}
                    onExport={handleExport}
                    refreshing={isRefreshLoading}
                />

                <ReviewTable
                    reviews={reviews}
                    loading={isTableLoading}
                    onViewDetail={handleViewDetail}
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            </Card>

            {/* Detail Modal */}
            <ReviewDetailModal
                visible={isDetailModalVisible}
                review={selectedReview}
                onClose={() => setIsDetailModalVisible(false)}
            />

            {/* Edit Drawer */}
            <ReviewFormDrawer
                visible={isDrawerVisible}
                review={editingReview}
                onClose={handleDrawerClose}
                onSubmit={handleFormSubmit}
                loading={isMutating}
            />
        </>
    )
}

export default AdminReviews
