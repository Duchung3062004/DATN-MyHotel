import test from 'node:test'
import assert from 'node:assert/strict'
import dayjs from 'dayjs'
import { QueryClient } from '@tanstack/react-query'
import {
    hasBookingConflict, invalidateBookingAvailability, isBookingConflictError,
    isBookingDateDisabled, roomSearchParams, toBookingISO, toPickerDate
} from './src/utils/bookingAvailability.js'

const day = n => dayjs('2030-04-01').date(n)
const stay = {
    id: 'a', status: 'PENDING',
    checkinDate: '2030-04-07T17:00:00.000Z',
    checkoutDate: '2030-04-09T17:00:00.000Z'
}

test('search and booking send the same dates in Vietnam', () => {
    const filters = roomSearchParams({ hotelId: 'h', checkIn: '2030-04-08', checkOut: '2030-04-10' })
    assert.deepEqual(filters, { hotelId: 'h', checkinDate: stay.checkinDate, checkoutDate: stay.checkoutDate })
    assert.equal(toBookingISO(day(8)), filters.checkinDate)
    assert.equal(toPickerDate(filters.checkoutDate).format('YYYY-MM-DD'), '2030-04-10')
    assert.deepEqual(roomSearchParams({ checkIn: '2030-04-08', page: 2 }), { page: 2 })
    assert.equal(toBookingISO('2030-02-30'), null)
})

test('active bookings block full, partial and enclosing ranges but allow adjacent nights', () => {
    for (const status of ['PENDING', 'CONFIRMED', 'CHECKED_IN']) {
        const bookings = [{ ...stay, status }]
        for (const [start, end] of [[8, 10], [7, 9], [9, 11], [7, 11], [8, 9]]) {
            assert.equal(hasBookingConflict(bookings, day(start), day(end)), true, status)
        }
        assert.equal(hasBookingConflict(bookings, day(7), day(8)), false)
        assert.equal(hasBookingConflict(bookings, day(10), day(12)), false)
    }
})

test('released rooms and an edited booking do not block themselves', () => {
    for (const booking of [{ ...stay, status: 'CANCELLED' }, { ...stay, status: 'CHECKED_OUT' }, { ...stay, deletedAt: '2030-04-01' }]) {
        assert.equal(hasBookingConflict([booking], day(8), day(10)), false)
    }
    assert.equal(hasBookingConflict([stay], stay.checkinDate, stay.checkoutDate, 'a'), false)
    assert.equal(hasBookingConflict([stay, { ...stay, id: 'b' }], stay.checkinDate, stay.checkoutDate, 'a'), true)
})

test('picker allows checkout on a booked arrival and prevents jumping over it', () => {
    const disabled = (n, from) => isBookingDateDisabled(day(n), { type: 'date', from: from && day(from) }, [stay])
    assert.equal(disabled(8), true)
    assert.equal(disabled(9), true)
    assert.equal(disabled(10), false)
    assert.equal(disabled(8, 7), false)
    assert.equal(disabled(11, 7), true)
    assert.equal(disabled(7, 11), true)
    assert.equal(disabled(7, 7), true)
    assert.equal(isBookingDateDisabled(day(8), {}, [stay], 'a'), false)
})

test('booking conflicts and cache invalidation cover room details, search and booking lists', async () => {
    assert.equal(isBookingConflictError({ response: { status: 409 } }), true)
    assert.equal(isBookingConflictError({ response: { data: { code: 'BOOKING_DATE_CONFLICT' } } }), true)
    assert.equal(isBookingConflictError({ response: { status: 500 } }), false)
    const client = new QueryClient({ defaultOptions: { queries: { staleTime: 300000 } } })
    const keys = [['unit-detail', '101'], ['rooms', {}], ['admin', 'rooms-booking', {}], ['bookings', 'customer']]
    for (const key of keys) client.setQueryData(key, [])
    await invalidateBookingAvailability(client)
    for (const key of keys) assert.equal(client.getQueryState(key).isInvalidated, true)
    client.clear()
})
