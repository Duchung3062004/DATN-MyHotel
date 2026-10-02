import { lazy } from 'react'
import { ROLE_CODES } from '@constants'

const CustomerRoutes = [
  {
    path: 'booking/new',
    component: lazy(() => import('@pages/customer/booking/new')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
  {
    path: 'notifications',
    component: lazy(() => import('@pages/customer/notifications')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER, ROLE_CODES.STAFF, ROLE_CODES.ADMIN] },
  },
  {
    path: 'my-bookings',
    component: lazy(() => import('@pages/customer/my-bookings')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
  {
    path: 'my-bookings/view/:id',
    component: lazy(() => import('@pages/customer/my-bookings')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
  {
    path: 'bookings/:id',
    component: lazy(() => import('@pages/customer/booking-detail')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
  {
    path: 'payment/:bookingId',
    component: lazy(() => import('@pages/customer/payment')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
  {
    path: 'reviews/:bookingId',
    component: lazy(() => import('@pages/customer/review')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
  {
    path: 'profile',
    component: lazy(() => import('@pages/customer/profile')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
  {
    path: 'my-vouchers',
    component: lazy(() => import('@pages/customer/my-vouchers')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
  {
    path: 'notifications',
    component: lazy(() => import('@pages/customer/notifications')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.CUSTOMER] },
  },
]

export default CustomerRoutes
