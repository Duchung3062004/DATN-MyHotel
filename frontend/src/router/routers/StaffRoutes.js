import { lazy } from 'react'
import { ROLE_CODES } from '@constants'

const StaffRoutes = [
  {
    path: 'staff/dashboard',
    component: lazy(() => import('@pages/staff/dashboard')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.STAFF, ROLE_CODES.ADMIN] },
  },
  {
    path: 'staff/bookings',
    component: lazy(() => import('@pages/staff/booking')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.STAFF, ROLE_CODES.ADMIN] },
  },
  {
    path: 'staff/rooms',
    component: lazy(() => import('@pages/staff/rooms')),
    meta: { requiresAuth: true, roles: [ROLE_CODES.STAFF, ROLE_CODES.ADMIN] },
  }
]

export default StaffRoutes
