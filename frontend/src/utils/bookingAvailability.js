import dayjs from 'dayjs'

const occupyingStatuses = new Set(['PENDING', 'CONFIRMED', 'CHECKED_IN'])

// A picker value is a calendar date at the hotel, regardless of the browser's timezone.
export function toBookingISO(date) {
    const day = dayjs.isDayjs(date) ? date.format('YYYY-MM-DD') : date
    if (!/^\d{4}-\d{2}-\d{2}$/.test(day) || dayjs(day).format('YYYY-MM-DD') !== day) return null
    return new Date(day + 'T00:00:00+07:00').toISOString()
}

export function toPickerDate(instant) {
    const vietnamTime = new Date(instant).getTime() + 7 * 60 * 60 * 1000
    return dayjs(new Date(vietnamTime).toISOString().slice(0, 10))
}

export function roomSearchParams({ checkIn, checkOut, ...filters }) {
    const checkinDate = toBookingISO(checkIn)
    const checkoutDate = toBookingISO(checkOut)
    if (checkinDate && checkoutDate && checkinDate < checkoutDate) {
        return { ...filters, checkinDate, checkoutDate }
    }
    return filters
}

function timestamp(value) {
    if (dayjs.isDayjs(value) || /^\d{4}-\d{2}-\d{2}$/.test(value)) {
        return Date.parse(toBookingISO(value))
    }
    return new Date(value).getTime()
}

export function hasBookingConflict(bookings, checkinDate, checkoutDate, excludeBookingId) {
    if (!checkinDate || !checkoutDate || !Array.isArray(bookings)) return false
    const start = timestamp(checkinDate)
    const end = timestamp(checkoutDate)
    // Match the backend's half-open interval. A checkout can meet the next check-in.
    return start < end && bookings.some(booking =>
        occupyingStatuses.has(booking?.status) && !booking.deletedAt &&
        (!excludeBookingId || booking.id !== excludeBookingId) &&
        timestamp(booking.checkinDate) < end && timestamp(booking.checkoutDate) > start
    )
}

export function isBookingDateDisabled(current, info, bookings, excludeBookingId) {
    if (!current || (info?.type && info.type !== 'date')) return false
    const from = info?.from
    if (!from) return hasBookingConflict(bookings, current, current.add(1, 'day'), excludeBookingId)
    if (current.isSame(from, 'day')) return true
    const [start, end] = current.isBefore(from, 'day') ? [current, from] : [from, current]
    return hasBookingConflict(bookings, start, end, excludeBookingId)
}

export function isBookingConflictError(error) {
    return error?.response?.data?.code === 'BOOKING_DATE_CONFLICT' || error?.response?.status === 409
}

export function invalidateBookingAvailability(queryClient) {
    const keys = [
        ['unit-detail'], ['rooms'], ['available-rooms'], ['admin', 'rooms-booking'],
        ['bookings'], ['booking'], ['my-bookings'], ['admin', 'bookings'], ['admin', 'booking'],
        ['detail-booking'], ['admin', 'dashboard']
    ]
    return Promise.all(keys.map(queryKey => queryClient.invalidateQueries({ queryKey })))
}
