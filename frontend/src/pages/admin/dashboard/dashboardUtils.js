/**
 * @param {number | null | undefined} amount
 * @param {string} lang i18n language code (e.g. 'vi', 'en')
 */
export const formatVnd = (amount, lang) => {
    const loc = lang?.startsWith('vi') ? 'vi-VN' : 'en-US'
    return new Intl.NumberFormat(loc, {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0
    }).format(Number(amount) || 0)
}

/**
 * Maps API revenue-chart payload to Recharts rows.
 */
export const buildRevenueChartRows = (raw) => {
    if (!raw?.labels?.length) return []
    return raw.labels.map((label, i) => ({
        label,
        revenue: raw.revenue?.[i] ?? 0,
        bookingCount: raw.bookingCount?.[i] ?? 0
    }))
}
