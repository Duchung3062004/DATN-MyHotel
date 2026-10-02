import React, { useState, useMemo, useEffect, useCallback } from 'react'
import { useSelector } from 'react-redux'
import { Card, Tabs } from 'antd'
import { useTranslation } from 'react-i18next'
import { selectUser } from '@store/slices/authSlice'
import { toast } from 'react-toastify'
import { InboxOutlined, DatabaseOutlined, SwapOutlined } from '@ant-design/icons'
import PageMeta from '@components/stores/PageMeta'
import PageHeader from '@components/admin/PageHeader'
import { exportRowsToExcel } from '@utils/excelExport'
import useDebounce from '@hooks/useDebounce'
import { useGetSupplyItems, useGetSupplyStats, useGetSupplyItemSelectList, useGetInventories, useGetInventoryStats, useGetInventoryDetail, useGetInventoryTransactions, useGetInventoryTransactionStats, useDeleteSupply, useUpdateSupply, useCreateSupply, useDeleteInventory, useUpdateInventory, useCreateInventory, useCreateInventoryTransaction, useDeleteInventoryTransaction, useUpdateInventoryTransaction, useBatchCreateHotelItems } from './hooks'
import { SuppliesStats, SuppliesToolbar, SupplyItemsTable, InventoryTable, InventoryTransactionsTable, RecordDetailModal, InventoryDetailModal, InventoryTransactionEditModal, StockInModal, SupplyItemCreateModal, WarehouseEditModal, LinkSupplyItemsToHotelModal } from './components'
import { useGetHotelItemsByHotelId } from '../hotel-items/hooks'

const AdminSupplies = () => {
    const { t } = useTranslation()
    const user = useSelector(selectUser)
    const [activeTab, setActiveTab] = useState('items')
    const [page, setPage] = useState(1)
    const [pageSize, setPageSize] = useState(10)
    const [searchText, setSearchText] = useState('')
    const [hotelFilter, setHotelFilter] = useState(undefined)
    const [detailRecord, setDetailRecord] = useState(null)
    const [editingRecord, setEditingRecord] = useState(null)
    const [isStockInOpen, setIsStockInOpen] = useState(false)
    const [linkHotelModalOpen, setLinkHotelModalOpen] = useState(false)
    const [linkModalHotelId, setLinkModalHotelId] = useState(undefined)
    const [supplyItemModalOpen, setSupplyItemModalOpen] = useState(false)
    const [editingSupplyItem, setEditingSupplyItem] = useState(null)
    const [editingInventoryTransaction, setEditingInventoryTransaction] = useState(null)
    const debouncedSearchText = useDebounce(searchText)

    const itemQuery = useGetSupplyItems({
        page,
        limit: pageSize,
        search: debouncedSearchText.trim() || undefined
    })
    const inventoryQuery = useGetInventories({
        page,
        limit: pageSize,
        hotelId: hotelFilter || undefined,
        search: debouncedSearchText.trim() || undefined
    })
    const transactionQuery = useGetInventoryTransactions({
        page,
        limit: pageSize,
        hotelId: hotelFilter || undefined,
        search: debouncedSearchText.trim() || undefined
    })
    const { data: itemStats, isLoading: isItemStatsLoading, isFetching: isItemStatsFetching } = useGetSupplyStats()
    const { data: inventoryStats, isLoading: isInventoryStatsLoading, isFetching: isInventoryStatsFetching } = useGetInventoryStats()
    const { data: transactionStats, isLoading: isTransactionStatsLoading, isFetching: isTransactionStatsFetching } = useGetInventoryTransactionStats()
    const supplyItemSelectListQuery = useGetSupplyItemSelectList({ enabled: supplyItemModalOpen })
    const inventoryDetailQuery = useGetInventoryDetail(detailRecord?.id, {
        enabled: Boolean(activeTab === 'inventory' && detailRecord?.id)
    })

    const deleteSupplyMutation = useDeleteSupply()
    const updateSupplyMutation = useUpdateSupply()
    const deleteInventoryMutation = useDeleteInventory()
    const updateInventoryMutation = useUpdateInventory()
    const createInventoryMutation = useCreateInventory()
    const createTransactionMutation = useCreateInventoryTransaction()
    const deleteTransactionMutation = useDeleteInventoryTransaction()
    const updateTransactionMutation = useUpdateInventoryTransaction()
    const createSupplyMutation = useCreateSupply()
    const batchCreateHotelItemsMutation = useBatchCreateHotelItems()

    const linkModalHotelItemsQuery = useGetHotelItemsByHotelId(linkModalHotelId, {
        enabled: linkHotelModalOpen && Boolean(linkModalHotelId)
    })
    const linkModalSupplyQuery = useGetSupplyItems(
        { page: 1, limit: 100 },
        { enabled: linkHotelModalOpen && Boolean(linkModalHotelId) }
    )

    const availableSupplyItemsForHotel = useMemo(() => {
        const assigned = new Set(
            (linkModalHotelItemsQuery.data?.items ?? []).map((r) => r.supplyItemId).filter(Boolean)
        )
        return (linkModalSupplyQuery.data?.items ?? []).filter((s) => s.id && !assigned.has(s.id))
    }, [linkModalHotelItemsQuery.data, linkModalSupplyQuery.data])

    const linkModalListLoading =
        linkModalHotelItemsQuery.isLoading ||
        linkModalHotelItemsQuery.isFetching ||
        linkModalSupplyQuery.isLoading ||
        linkModalSupplyQuery.isFetching

    const currentQuery = useMemo(() => {
        if (activeTab === 'inventory') return inventoryQuery
        if (activeTab === 'transactions') return transactionQuery
        return itemQuery
    }, [activeTab, itemQuery, inventoryQuery, transactionQuery])

    const rows = useMemo(() => currentQuery.data?.items ?? [], [currentQuery.data])
    const pagination = currentQuery.data?.pagination ?? null
    const isLoading = currentQuery.isLoading || currentQuery.isFetching

    useEffect(() => {
        setPage(1)
    }, [debouncedSearchText, hotelFilter, activeTab])

    useEffect(() => {
        if (!detailRecord) {
            setEditingInventoryTransaction(null)
        }
    }, [detailRecord])

    const handleExport = useCallback(() => {
        const e = (key) => t(`warehouse.exportColumns.${key}`)
        const columnsByTab = {
            items: [
                { header: e('name'), value: (item) => item.name || '' },
                { header: e('category'), value: (item) => item.category || '' },
                { header: e('unit'), value: (item) => item.unit || '' }
            ],
            inventory: [
                { header: e('supplyItem'), value: (item) => item.supplyItem?.name || item.supplyItemName || '' },
                { header: e('hotel'), value: (item) => item.hotel?.name || '' },
                { header: e('location'), value: (item) => item.location || '' },
                { header: e('quantity'), value: (item) => Number(item.quantity || 0) }
            ],
            transactions: [
                { header: e('supplyItem'), value: (item) => item.supplyItem?.name || '' },
                { header: e('hotel'), value: (item) => item.hotel?.name || '' },
                { header: e('type'), value: (item) => item.transaction_type || '' },
                { header: e('quantity'), value: (item) => Number(item.quantity || 0) },
                {
                    header: e('date'),
                    value: (item) =>
                        item.transaction_date ? new Date(item.transaction_date).toLocaleString() : ''
                },
                {
                    header: e('bookingChargeId'),
                    value: (item) => item.bookingChargeId || ''
                }
            ]
        }

        const exported = exportRowsToExcel({
            rows,
            fileName: `warehouse-${activeTab}`,
            sheetName: activeTab,
            columns: columnsByTab[activeTab]
        })

        if (!exported) {
            toast.warning(t('warehouse.messages.exportNoData'))
            return
        }
        toast.success(t('warehouse.messages.exportSuccess'))
    }, [rows, activeTab, t])

    const mutationLoading = (
        createTransactionMutation.isPending ||
        createSupplyMutation.isPending ||
        updateSupplyMutation.isPending ||
        updateInventoryMutation.isPending ||
        updateTransactionMutation.isPending
    )

    const handlePrimaryAction = (actionKey) => {
        if (actionKey === 'stock-in') {
            setIsStockInOpen(true)
            return
        }
        if (actionKey === 'link-hotel-products') {
            setLinkModalHotelId(hotelFilter ?? undefined)
            setLinkHotelModalOpen(true)
            return
        }
        if (actionKey === 'supply-create') {
            setEditingSupplyItem(null)
            setSupplyItemModalOpen(true)
        }
    }

    const handleLinkHotelProductsSubmit = useCallback(
        async ({ hotelId, items }) => {
            if (!hotelId) {
                toast.warning(t('warehouse.linkHotelProducts.hotelRequired'))
                return
            }
            if (!items?.length) {
                toast.warning(t('warehouse.linkHotelProducts.noneSelected'))
                return
            }
            const payloads = items.map(({ supplyItemId, sellPrice, costPrice }) => ({
                hotelId,
                supplyItemId,
                sellPrice: String(sellPrice),
                costPrice: costPrice != null && costPrice !== '' ? String(costPrice) : null,
                isActive: true
            }))
            try {
                await batchCreateHotelItemsMutation.mutateAsync(payloads)
                toast.success(t('warehouse.linkHotelProducts.success', { count: items.length }))
                setLinkHotelModalOpen(false)
                setLinkModalHotelId(undefined)
            } catch {
                toast.error(t('warehouse.linkHotelProducts.error'))
            }
        },
        [batchCreateHotelItemsMutation, t]
    )

    const handleOpenEditSupplyItem = useCallback((record) => {
        setEditingSupplyItem(record)
        setSupplyItemModalOpen(true)
    }, [])

    const handleSupplyItemModalSubmit = useCallback(
        (values) => {
            const payload = {
                name: values.name?.trim(),
                category: values.category?.trim() || undefined,
                unit: values.unit?.trim(),
                itemType: values.itemType
            }
            if (editingSupplyItem?.id) {
                updateSupplyMutation.mutate(
                    { id: editingSupplyItem.id, ...payload },
                    {
                        onSuccess: () => {
                            toast.success(t('warehouse.messages.updateSuccess'))
                            setSupplyItemModalOpen(false)
                            setEditingSupplyItem(null)
                        },
                        onError: () => toast.error(t('warehouse.messages.updateFailed'))
                    }
                )
                return
            }
            createSupplyMutation.mutate(payload, {
                onSuccess: () => {
                    toast.success(t('warehouse.messages.createSupplySuccess'))
                    setSupplyItemModalOpen(false)
                },
                onError: () => toast.error(t('warehouse.messages.createSupplyFailed'))
            })
        },
        [editingSupplyItem, createSupplyMutation, updateSupplyMutation, t]
    )

    const handleDelete = (id) => {
        const configs = {
            items: deleteSupplyMutation,
            inventory: deleteInventoryMutation,
            transactions: deleteTransactionMutation
        }

        configs[activeTab].mutate(id, {
            onSuccess: () => toast.success(t('warehouse.messages.deleteSuccess')),
            onError: () => toast.error(t('warehouse.messages.deleteFailed'))
        })
    }

    const handleEditSubmit = (values) => {
        const payload = {
            ...values,
            transaction_date: values.transaction_date?.toISOString?.() ?? values.transaction_date
        }

        if (activeTab === 'inventory') {
            updateInventoryMutation.mutate(
                { id: editingRecord.id, ...payload },
                {
                    onSuccess: () => {
                        toast.success(t('warehouse.messages.updateSuccess'))
                        setEditingRecord(null)
                    },
                    onError: () => toast.error(t('warehouse.messages.updateFailed'))
                }
            )
            return
        }
        if (activeTab === 'transactions') {
            updateTransactionMutation.mutate(
                { id: editingRecord.id, ...payload },
                {
                    onSuccess: () => {
                        toast.success(t('warehouse.messages.updateSuccess'))
                        setEditingRecord(null)
                    },
                    onError: () => toast.error(t('warehouse.messages.updateFailed'))
                }
            )
        }
    }

    const handleInventoryTransactionEditSubmit = useCallback(
        (values) => {
            if (!editingInventoryTransaction) return
            updateTransactionMutation.mutate(
                {
                    id: editingInventoryTransaction.id,
                    inventoryId: editingInventoryTransaction.inventoryId,
                    quantity: values.quantity,
                    transaction_type: values.transaction_type,
                    transaction_date: values.transaction_date?.toISOString?.() ?? values.transaction_date,
                    notes: values.notes?.trim() || undefined
                },
                {
                    onSuccess: () => {
                        toast.success(t('warehouse.messages.updateSuccess'))
                        setEditingInventoryTransaction(null)
                    },
                    onError: () => toast.error(t('warehouse.messages.updateFailed'))
                }
            )
        },
        [editingInventoryTransaction, updateTransactionMutation, t]
    )

    const handleDeleteInventoryTransactionFromDetail = useCallback(
        (transactionId) => {
            deleteTransactionMutation.mutate(transactionId, {
                onSuccess: () => toast.success(t('warehouse.messages.deleteSuccess')),
                onError: () => toast.error(t('warehouse.messages.deleteFailed'))
            })
        },
        [deleteTransactionMutation, t]
    )

    const handleStockInSubmit = useCallback(
        async ({ transaction_date, notes, lines }) => {
            const dateIso = transaction_date?.toISOString?.() ?? transaction_date
            const notesTrimmed = notes?.trim() || undefined
            const pickInventoryId = (res) => {
                const body = res?.data ?? res
                return body?.inventory?.id ?? body?.data?.inventory?.id ?? body?.id
            }
            try {
                for (const line of lines) {
                    let inventoryId = line.inventoryId
                    if (line.needsCreateInventory && line.supplyItemId && line.hotelId) {
                        const created = await createInventoryMutation.mutateAsync({
                            hotelId: line.hotelId,
                            supplyItemId: line.supplyItemId,
                            quantity: 0
                        })
                        inventoryId = pickInventoryId(created)
                        if (!inventoryId) {
                            toast.error(t('warehouse.messages.stockInFailed'))
                            return
                        }
                    }
                    if (!inventoryId) continue
                    await createTransactionMutation.mutateAsync({
                        inventoryId,
                        quantity: line.quantity,
                        transaction_type: 'IN',
                        transaction_date: dateIso,
                        notes: notesTrimmed,
                        staffId: user?.id
                    })
                }
                toast.success(t('warehouse.messages.batchStockInSuccess', { count: lines.length }))
                setIsStockInOpen(false)
            } catch {
                toast.error(t('warehouse.messages.stockInFailed'))
            }
        },
        [createInventoryMutation, createTransactionMutation, t, user?.id]
    )

    return (
        <>
            <PageMeta title={t('warehouse.title')} />
            <PageHeader title={t('warehouse.title')} subtitle={t('warehouse.description')} />

            <SuppliesStats
                itemStats={itemStats}
                inventoryStats={inventoryStats}
                transactionStats={transactionStats}
                loadingStates={{
                    item: isItemStatsLoading || isItemStatsFetching,
                    inventory: isInventoryStatsLoading || isInventoryStatsFetching,
                    movement: isTransactionStatsLoading || isTransactionStatsFetching
                }}
            />

            <Card className="rounded-xl shadow-sm">
                <SuppliesToolbar
                    activeTab={activeTab}
                    searchText={searchText}
                    onSearchChange={setSearchText}
                    hotelFilter={hotelFilter}
                    onHotelFilterChange={setHotelFilter}
                    onRefresh={currentQuery.refetch}
                    refreshLoading={currentQuery.isFetching}
                    onExport={handleExport}
                    onPrimaryAction={handlePrimaryAction}
                />

                <Tabs
                    activeKey={activeTab}
                    onChange={setActiveTab}
                    className="mb-4"
                    items={[
                        {
                            key: 'items',
                            label: (
                                <span className="flex items-center gap-2">
                                    <InboxOutlined />
                                    {t('warehouse.tabs.items')}
                                </span>
                            )
                        },
                        {
                            key: 'inventory',
                            label: (
                                <span className="flex items-center gap-2">
                                    <DatabaseOutlined />
                                    {t('warehouse.tabs.inventory')}
                                </span>
                            )
                        },
                        {
                            key: 'transactions',
                            label: (
                                <span className="flex items-center gap-2">
                                    <SwapOutlined />
                                    {t('warehouse.tabs.transactions')}
                                </span>
                            )
                        }
                    ]}
                />

                {activeTab === 'items' && (
                    <SupplyItemsTable
                        rows={rows}
                        loading={isLoading}
                        pagination={pagination}
                        onPageChange={(newPage, newPageSize) => {
                            setPage(newPage)
                            setPageSize(newPageSize)
                        }}
                        onEdit={handleOpenEditSupplyItem}
                        onDelete={handleDelete}
                    />
                )}
                {activeTab === 'inventory' && (
                    <InventoryTable
                        rows={rows}
                        loading={isLoading}
                        pagination={pagination}
                        onPageChange={(newPage, newPageSize) => {
                            setPage(newPage)
                            setPageSize(newPageSize)
                        }}
                        onView={setDetailRecord}
                        onEdit={setEditingRecord}
                        onDelete={handleDelete}
                    />
                )}
                {activeTab === 'transactions' && (
                    <InventoryTransactionsTable
                        rows={rows}
                        loading={isLoading}
                        pagination={pagination}
                        onPageChange={(newPage, newPageSize) => {
                            setPage(newPage)
                            setPageSize(newPageSize)
                        }}
                        onView={setDetailRecord}
                        onEdit={setEditingRecord}
                        onDelete={handleDelete}
                    />
                )}
            </Card>

            {activeTab === 'inventory' && detailRecord ? (
                <InventoryDetailModal
                    open={Boolean(detailRecord)}
                    onClose={() => setDetailRecord(null)}
                    loading={inventoryDetailQuery.isLoading || inventoryDetailQuery.isFetching}
                    isError={inventoryDetailQuery.isError}
                    onRetry={inventoryDetailQuery.refetch}
                    inventory={inventoryDetailQuery.data}
                    onEditTransaction={setEditingInventoryTransaction}
                    onDeleteTransaction={handleDeleteInventoryTransactionFromDetail}
                    transactionActionPending={
                        deleteTransactionMutation.isPending || updateTransactionMutation.isPending
                    }
                />
            ) : (
                <RecordDetailModal open={Boolean(detailRecord)} record={detailRecord} onClose={() => setDetailRecord(null)} />
            )}
            <InventoryTransactionEditModal
                open={Boolean(editingInventoryTransaction)}
                record={editingInventoryTransaction}
                onClose={() => setEditingInventoryTransaction(null)}
                onSubmit={handleInventoryTransactionEditSubmit}
                loading={updateTransactionMutation.isPending}
            />
            <WarehouseEditModal
                open={
                    Boolean(editingRecord) &&
                    (activeTab === 'inventory' || activeTab === 'transactions')
                }
                tab={activeTab}
                record={editingRecord}
                onClose={() => setEditingRecord(null)}
                onSubmit={handleEditSubmit}
                loading={mutationLoading}
            />
            <StockInModal
                open={isStockInOpen}
                onClose={() => setIsStockInOpen(false)}
                onSubmit={handleStockInSubmit}
                loading={createTransactionMutation.isPending || createInventoryMutation.isPending}
            />
            <SupplyItemCreateModal
                open={supplyItemModalOpen}
                onClose={() => {
                    setSupplyItemModalOpen(false)
                    setEditingSupplyItem(null)
                }}
                onSubmit={handleSupplyItemModalSubmit}
                loading={createSupplyMutation.isPending || updateSupplyMutation.isPending}
                editingSupplyItem={editingSupplyItem}
                categories={supplyItemSelectListQuery.data?.categories ?? []}
                units={supplyItemSelectListQuery.data?.units ?? []}
                selectListLoading={supplyItemSelectListQuery.isLoading || supplyItemSelectListQuery.isFetching}
            />
            <LinkSupplyItemsToHotelModal
                open={linkHotelModalOpen}
                onClose={() => {
                    setLinkHotelModalOpen(false)
                    setLinkModalHotelId(undefined)
                }}
                hotelId={linkModalHotelId}
                onHotelIdChange={setLinkModalHotelId}
                rows={availableSupplyItemsForHotel}
                loading={linkModalListLoading}
                submitting={batchCreateHotelItemsMutation.isPending}
                onSubmit={handleLinkHotelProductsSubmit}
            />
        </>
    )
}

export default AdminSupplies
