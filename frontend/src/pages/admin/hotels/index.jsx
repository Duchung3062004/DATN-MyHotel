import React, { useState, useMemo, useCallback, useEffect } from 'react'
import { Card } from 'antd'
import { useTranslation } from 'react-i18next'
import { toast } from 'react-toastify'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { exportRowsToExcel } from '@utils/excelExport'
import useDebounce from '../../../hooks/useDebounce'
import { HotelStats, HotelToolbar, HotelTable, HotelDetailModal, HotelFormDrawer } from './components'
import {
    useGetHotels,
    useGetHotelById,
    useCreateHotel,
    useUpdateHotel,
    useDeleteHotel
} from './hooks'

const AdminHotels = () => {
    const { t } = useTranslation()

    // Pagination & filters state
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchText, setSearchText] = useState('')
    const [parkingFilter, setParkingFilter] = useState('all')
    const debouncedSearchText = useDebounce(searchText)

    // Selection & modals
    const [selectedRowKeys, setSelectedRowKeys] = useState([])
    const [isDetailModalVisible, setIsDetailModalVisible] = useState(false)
    const [detailHotelId, setDetailHotelId] = useState(null)

    // Drawer state
    const [isDrawerVisible, setIsDrawerVisible] = useState(false)
    const [editingHotel, setEditingHotel] = useState(null)

    // Fetch hotels from API
    const { data, isLoading, isFetching, refetch } = useGetHotels({
        page,
        limit: pageSize,
        search: debouncedSearchText.trim() || undefined,
        hasParking:
            parkingFilter === 'all'
                ? undefined
                : parkingFilter === 'yes'
                    ? true
                    : false
    })

    // Mutations
    const createMutation = useCreateHotel()
    const updateMutation = useUpdateHotel()
    const deleteMutation = useDeleteHotel()

    const hotels = useMemo(() => data?.items ?? [], [data])
    const pagination = data?.pagination ?? null

    const {
        data: hotelDetail,
        isLoading: isHotelDetailLoading,
        isError: isHotelDetailError
    } = useGetHotelById(detailHotelId, {
        enabled: isDetailModalVisible && !!detailHotelId
    })

    useEffect(() => {
        setPage(1)
    }, [debouncedSearchText, parkingFilter])

    // --- CRUD Handlers ---

    const handleCreate = useCallback(() => {
        setEditingHotel(null)
        setIsDrawerVisible(true)
    }, [])

    const handleEdit = useCallback((hotel) => {
        setEditingHotel(hotel)
        setIsDrawerVisible(true)
    }, [])

    const handleDrawerClose = useCallback(() => {
        setIsDrawerVisible(false)
        setEditingHotel(null)
    }, [])

    const handleFormSubmit = useCallback((values) => {
        if (values.id) {
            // Update
            updateMutation.mutate(values, {
                onSuccess: () => {
                    toast.success(t('admin.hotels.messages.updateSuccess'))
                    handleDrawerClose()
                },
                onError: () => {
                    toast.error(t('admin.hotels.messages.updateError'))
                }
            })
        } else {
            // Create
            createMutation.mutate(values, {
                onSuccess: () => {
                    toast.success(t('admin.hotels.messages.createSuccess'))
                    handleDrawerClose()
                },
                onError: () => {
                    toast.error(t('admin.hotels.messages.createError'))
                }
            })
        }
    }, [createMutation, updateMutation, handleDrawerClose, t])

    const handleDelete = useCallback((hotelId) => {
        deleteMutation.mutate(hotelId, {
            onSuccess: () => {
                toast.success(t('admin.hotels.messages.deleteSuccess'))
            },
            onError: () => {
                toast.error(t('admin.hotels.messages.deleteError'))
            }
        })
    }, [deleteMutation, t])

    const handleViewDetail = useCallback((hotel) => {
        setDetailHotelId(hotel?.id ?? null)
        setIsDetailModalVisible(true)
    }, [])

    const handleDetailModalClose = useCallback(() => {
        setIsDetailModalVisible(false)
        setDetailHotelId(null)
    }, [])

    const handlePageChange = useCallback((newPage, newPageSize) => {
        setPage(newPage)
        setPageSize(newPageSize)
    }, [])

    const handleExport = useCallback(() => {
        const exported = exportRowsToExcel({
            rows: hotels,
            fileName: 'hotels',
            sheetName: 'Hotels',
            columns: [
                { header: t('admin.hotels.table.hotel'), value: (item) => item.name },
                { header: t('admin.hotels.table.address', 'Address'), value: (item) => item.address },
                { header: t('admin.hotels.table.phone'), value: (item) => item.phone },
                { header: t('admin.hotels.table.email'), value: (item) => item.email },
                { header: t('admin.hotels.table.parking'), value: (item) => item.hasParking ? t('admin.hotels.parking.yes') : t('admin.hotels.parking.no') },
                { header: t('admin.hotels.table.createdAt'), value: (item) => item.createdAt ? new Date(item.createdAt).toLocaleDateString('vi-VN') : '' }
            ]
        })

        if (!exported) {
            toast.warning(t('admin.hotels.messages.noDataExport', 'Khong co du lieu de xuat'))
            return
        }

        toast.success(t('admin.hotels.messages.exportSuccess', 'Xuat du lieu thanh cong'))
    }, [hotels, t])

    const isMutating = createMutation.isPending || updateMutation.isPending

    return (
        <>
            <PageMeta title={t('admin.hotels.title')} />
            <PageHeader
                title={t('admin.hotels.title')}
            // subtitle={t('admin.hotels.description')}
            />

            {/* Stats Cards */}
            <HotelStats />

            {/* Main Table Card */}
            <Card className="rounded-xl shadow-sm">
                <HotelToolbar
                    searchText={searchText}
                    setSearchText={setSearchText}
                    parkingFilter={parkingFilter}
                    setParkingFilter={setParkingFilter}
                    onCreate={handleCreate}
                    onRefresh={refetch}
                    onExport={handleExport}
                    refreshing={isFetching}
                />

                <HotelTable
                    hotels={hotels}
                    loading={isLoading || isFetching}
                    selectedRowKeys={selectedRowKeys}
                    onSelectionChange={setSelectedRowKeys}
                    onViewDetail={handleViewDetail}
                    onEdit={handleEdit}
                    onDelete={handleDelete}
                    pagination={pagination}
                    onPageChange={handlePageChange}
                />
            </Card>

            {/* Detail Modal */}
            <HotelDetailModal
                visible={isDetailModalVisible}
                hotel={hotelDetail}
                loading={isHotelDetailLoading}
                loadError={isHotelDetailError}
                onClose={handleDetailModalClose}
                onEdit={handleEdit}
            />

            {/* Create / Edit Drawer */}
            <HotelFormDrawer
                visible={isDrawerVisible}
                hotel={editingHotel}
                onClose={handleDrawerClose}
                onSubmit={handleFormSubmit}
                loading={isMutating}
            />
        </>
    )
}

export default AdminHotels
