import React, { useEffect, useMemo, useState } from 'react'
import { useTranslation } from 'react-i18next'
import { useLocation, useSearchParams } from 'react-router-dom'
import CreateLeadModal from './components/CreateLeadModal'

// Import components
import HeroSection from './components/HeroSection'
import ResultsSection from './components/ResultsSection'
import { useCondos, useUnits } from './hooks'
import './components/style.scss'
import CTASection from '../home/components/CTASection'
import PageMeta from '@components/ui/PageMeta'

const BASE_FILTERS = {
    hotelId: '',
    number: '',
    floor: '',
    capacity: '',
    bedSingle: '',
    bedDouble: '',
    hasBalcony: '',
    checkIn: '',
    checkOut: '',
    status: 'AVAILABLE'
}

const getFiltersFromSearchParams = (searchParams) => ({
    ...BASE_FILTERS,
    hotelId: searchParams.get('hotelId') || '',
    number: searchParams.get('number') || '',
    floor: searchParams.get('floor') || '',
    capacity: searchParams.get('capacity') || '',
    bedSingle: searchParams.get('bedSingle') || '',
    bedDouble: searchParams.get('bedDouble') || '',
    hasBalcony: searchParams.get('hasBalcony') || '',
    checkIn: searchParams.get('checkIn') || '',
    checkOut: searchParams.get('checkOut') || '',
    status: searchParams.get('status') || 'AVAILABLE'
})

const Rooms = () => {
    const { t } = useTranslation()
    const [searchParams] = useSearchParams()
    const location = useLocation()
    const searchParamsKey = searchParams.toString()

    const filtersFromUrl = useMemo(
        () => getFiltersFromSearchParams(new URLSearchParams(searchParamsKey)),
        [searchParamsKey]
    )

    // State
    const defaultFilters = filtersFromUrl
    const [tempFilters, setTempFilters] = useState(defaultFilters)
    const [appliedFilters, setAppliedFilters] = useState(defaultFilters)
    const [pagination, setPagination] = useState({
        current: 1,
        pageSize: 20
    })
    const [leadModalOpen, setLeadModalOpen] = useState(false)
    const [selectedUnit, setSelectedUnit] = useState(null)

    useEffect(() => {
        setTempFilters(filtersFromUrl)
        setAppliedFilters(filtersFromUrl)
        setPagination(prev => ({ ...prev, current: 1 }))
    }, [filtersFromUrl])

    useEffect(() => {
        const shouldScroll = location.state?.scrollToResults || location.hash === '#results'
        if (!shouldScroll) {
            return
        }

        const timeoutId = setTimeout(() => {
            const resultsSection = document.getElementById('rooms-results-section')
            if (resultsSection) {
                resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start' })
            }
        }, 120)

        return () => clearTimeout(timeoutId)
    }, [location.hash, location.state])

    // Fetch hotels for filter
    const { data: hotels, isLoading: isLoadingCondos } = useCondos()

    const { data: availableUnitsData, isLoading: isLoadingAvailableUnits } = useUnits({
        page: pagination.current,
        limit: pagination.pageSize,
        ...appliedFilters
    })

    const availableUnits = availableUnitsData?.data?.items || []
    const totalItems = availableUnitsData?.data?.pagination?.totalItems || 0


    const isLoading = isLoadingCondos || isLoadingAvailableUnits

    const handleTempFilterChange = (key, value) => {
        setTempFilters(prev => ({ ...prev, [key]: value }))
    }

    const handleApplyFilters = () => {
        setAppliedFilters(tempFilters)
        setPagination(prev => ({ ...prev, current: 1 }))
    }

    const handlePaginationChange = (page, pageSize) => {
        setPagination({ current: page, pageSize })
    }

    const handleCloseLeadModal = () => {
        setLeadModalOpen(false)
        setSelectedUnit(null)
    }

    const handleClearFilters = () => {
        const resetFilters = { ...BASE_FILTERS }
        setTempFilters(resetFilters)
        setAppliedFilters(resetFilters)
        setPagination(prev => ({ ...prev, current: 1 }))
    }


    return (
        <>
            <PageMeta
                title={t('unit.title')}
                description={t('unit.description')}
            />

            <HeroSection />

            <ResultsSection
                availableUnits={availableUnits}
                checkIn={appliedFilters.checkIn}
                checkOut={appliedFilters.checkOut}
                isLoading={isLoading}
                pagination={pagination}
                totalItems={totalItems}
                onPaginationChange={handlePaginationChange}
                onClearFilters={handleClearFilters}
                hotels={hotels}
                tempFilters={tempFilters}
                onTempFilterChange={handleTempFilterChange}
                onApplyFilters={handleApplyFilters}
            />

            <CTASection />

            <CreateLeadModal
                open={leadModalOpen}
                onClose={handleCloseLeadModal}
                unitId={selectedUnit?.id}
                unitInfo={selectedUnit}
            />
        </>
    )
}

export default Rooms
