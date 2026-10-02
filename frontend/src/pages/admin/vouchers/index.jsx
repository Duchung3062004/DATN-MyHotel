import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { toast } from 'react-toastify'
import { exportRowsToExcel } from '@utils/excelExport'
import { VoucherStats, VoucherToolbar, VoucherTable, VoucherDetailModal, VoucherFormModal } from './components'
import { useGetHotels } from '../hotels/hooks'
import { useGetVouchers, useGetVoucherById, useCreateVoucher, useUpdateVoucher } from './hooks'
import dayjs from 'dayjs'
import useDebounce from '../../../hooks/useDebounce'
import { useDeleteVoucher } from './hooks'

const AdminVouchers = () => {
    const { t } = useTranslation()

    // Pagination & filters state
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchText, setSearchText] = useState('')
    const debouncedSearchText = useDebounce(searchText)
    const [statusFilter, setStatusFilter] = useState('all')
    const [typeFilter, setTypeFilter] = useState('all')
    const [hotelFilter, setHotelFilter] = useState('all')

    // Selection & modals
    const [selectedVoucher, setSelectedVoucher] = useState(null)
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)
    const [isFormModalVisible, setIsFormModalVisible] = useState(false)
    const [editingVoucher, setEditingVoucher] = useState(null)

    const voucherListFilters = useMemo(() => {
        const search = debouncedSearchText.trim() || undefined
        const hotelId = hotelFilter !== 'all' ? hotelFilter : undefined
        const discountType = typeFilter !== 'all' ? typeFilter : undefined

        const base = { page, limit: pageSize, search, hotelId, discountType }

        if (statusFilter === 'active') return { ...base, isActive: true }
        if (statusFilter === 'inactive') return { ...base, isActive: false }
        if (statusFilter === 'expired') return { ...base, status: 'expired' }
        return base
    }, [
        page,
        pageSize,
        debouncedSearchText,
        statusFilter,
        typeFilter,
        hotelFilter
    ])

    useEffect(() => {
        setPage(1)
    }, [debouncedSearchText])

    const handleStatusFilterChange = useCallback((v) => {
        setPage(1)
        setStatusFilter(v)
    }, [])

    const handleTypeFilterChange = useCallback((v) => {
        setPage(1)
        setTypeFilter(v)
    }, [])

    const handleHotelFilterChange = useCallback((v) => {
        setPage(1)
        setHotelFilter(v)
    }, [])

    const { data: hotelsListData } = useGetHotels({ page: 1, limit: 100 })

    const hotels = useMemo(() => {
        return (hotelsListData?.items ?? []).map((h) => ({
            id: h.id,
            name: h.name
        }))
    }, [hotelsListData?.items])

    // Fetch vouchers from API (filters applied server-side)
    const { data, isLoading, refetch } = useGetVouchers(voucherListFilters)
    const createVoucherMutation = useCreateVoucher()
    const updateVoucherMutation = useUpdateVoucher()
    const deleteVoucherMutation = useDeleteVoucher()
    const vouchers = useMemo(() => data?.items ?? [], [data?.items])
    const pagination = data?.pagination ?? null
    const isSubmittingForm = createVoucherMutation.isPending || updateVoucherMutation.isPending

    const { data: voucherDetail, isLoading: isVoucherDetailLoading, isError: isVoucherDetailError } = useGetVoucherById(selectedVoucher?.id, { enabled: isDetailModalVisible && !!selectedVoucher?.id })

    // Handlers
    const handleViewDetail = (voucher) => {
        setSelectedVoucher(voucher)
        setIsDetailModalVisible(true)
    }

    const handleEdit = (voucher) => {
        setEditingVoucher(voucher)
        setIsFormModalVisible(true)
    }

    const handleDelete = (voucherId) => {
        deleteVoucherMutation.mutate(voucherId, {
            onSuccess: () => {
                toast.success(t('admin.vouchers.messages.deleteSuccess'))
            },
            onError: () => {
                toast.error(t('admin.vouchers.messages.deleteError'))
            }
        })
    }

    const handleCreate = () => {
        setEditingVoucher(null)
        setIsFormModalVisible(true)
    }

    const handleSubmitVoucher = async (payload) => {
        try {
            if (payload.id) {
                await updateVoucherMutation.mutateAsync(payload)
                toast.success(t('admin.vouchers.messages.updateSuccess'))
            } else {
                await createVoucherMutation.mutateAsync(payload)
                toast.success(t('admin.vouchers.messages.createSuccess'))
            }
            setIsFormModalVisible(false)
            setEditingVoucher(null)
        } catch {
            toast.error(t('admin.vouchers.messages.saveError'))
        }
    }

    const handleToggleActive = (voucherId, checked) => {
        updateVoucherMutation.mutate({ id: voucherId, isActive: checked },
            {
                onSuccess: () => {
                    toast.success(t('admin.vouchers.messages.updateSuccess'))
                },
                onError: () => {
                    toast.error(t('admin.vouchers.messages.updateError'))
                }
            }
        )
    }

    const handlePageChange = (newPage, newPageSize) => {
        setPage(newPage)
        setPageSize(newPageSize)
    }

    const handleExport = () => {
        const exported = exportRowsToExcel({
            rows: vouchers,
            fileName: 'vouchers',
            sheetName: 'Vouchers',
            columns: [
                { header: t('admin.vouchers.table.code', 'Code'), value: (item) => item.code },
                { header: t('admin.vouchers.table.voucher'), value: (item) => item.name },
                { header: t('admin.vouchers.table.discountType', 'Discount Type'), value: (item) => item.discountType },
                { header: t('admin.vouchers.table.discount'), value: (item) => Number(item.discountValue || 0) },
                { header: t('admin.vouchers.table.hotel'), value: (item) => item.hotel?.name || t('admin.vouchers.detail.allHotels') },
                { header: t('admin.vouchers.table.status'), value: (item) => item.isActive ? t('admin.vouchers.status.active') : t('admin.vouchers.status.inactive') },
                { header: t('admin.vouchers.table.startAt', 'Start Date'), value: (item) => item.startAt ? dayjs(item.startAt).format('DD/MM/YYYY') : '' },
                { header: t('admin.vouchers.table.endAt', 'End Date'), value: (item) => item.endAt ? dayjs(item.endAt).format('DD/MM/YYYY') : '' }
            ]
        })

        if (!exported) {
            toast.warning(t('admin.vouchers.messages.noDataExport', 'Khong co du lieu de xuat'))
            return
        }

        toast.success(t('admin.vouchers.messages.exportSuccess', 'Xuat du lieu thanh cong'))
    }

    return (
        <>
            <PageMeta title={t('admin.vouchers.title')} />
            <PageHeader
                title={t('admin.vouchers.title')}
            // subtitle={t('admin.vouchers.description')}
            />

            {/* Stats Cards */}
            <VoucherStats vouchers={vouchers} />

            {/* Main Table Card */}
            <Card className="rounded-xl shadow-sm">
                <VoucherToolbar
                    searchText={searchText}
                    setSearchText={setSearchText}
                    statusFilter={statusFilter}
                    setStatusFilter={handleStatusFilterChange}
                    typeFilter={typeFilter}
                    setTypeFilter={handleTypeFilterChange}
                    hotelFilter={hotelFilter}
                    setHotelFilter={handleHotelFilterChange}
                    hotels={hotels}
                    onCreate={handleCreate}
                    onRefresh={refetch}
                    onExport={handleExport}
                />

                <VoucherTable
                    vouchers={vouchers}
                    loading={isLoading}
                    onViewDetail={handleViewDetail}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    onToggleActive={handleToggleActive}
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            </Card>

            {/* Detail Modal */}
            <VoucherDetailModal
                visible={isDetailModalVisible}
                voucher={voucherDetail}
                loading={isVoucherDetailLoading}
                loadError={isVoucherDetailError}
                onClose={() => {
                    setIsDetailModalVisible(false)
                    setSelectedVoucher(null)
                }}
                onEdit={handleEdit}
            />

            <VoucherFormModal
                visible={isFormModalVisible}
                voucher={editingVoucher}
                loading={isSubmittingForm}
                onClose={() => {
                    setIsFormModalVisible(false)
                    setEditingVoucher(null)
                }}
                onSubmit={handleSubmitVoucher}
            />
        </>
    )
}

export default AdminVouchers
