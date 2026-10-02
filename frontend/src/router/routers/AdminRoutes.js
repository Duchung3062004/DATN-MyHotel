import { lazy } from 'react'
import { ROLE_CODES } from '@/constants'

const AdminRoutes = [
    {
        path: 'admin/dashboard',
        component: lazy(() => import('@pages/admin/dashboard')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN, ROLE_CODES.STAFF] }
    },
    {
        path: 'admin/booking',
        component: lazy(() => import('@pages/admin/booking')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN, ROLE_CODES.STAFF] }
    },
    {
        path: 'admin/vouchers',
        component: lazy(() => import('@pages/admin/vouchers')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },
    {
        path: 'admin/reviews',
        component: lazy(() => import('@pages/admin/reviews')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },
    {
        path: 'admin/hotels',
        component: lazy(() => import('@pages/admin/hotels')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },
    {
        path: 'admin/room-types',
        component: lazy(() => import('@pages/admin/room-types')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },
    {
        path: 'admin/rooms',
        component: lazy(() => import('@pages/admin/rooms')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN, ROLE_CODES.STAFF] }
    },
    {
        path: 'admin/hotel-items',
        component: lazy(() => import('@pages/admin/hotel-items')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },
    {
        path: 'admin/supplies',
        component: lazy(() => import('@pages/admin/supplies')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },
    {
        path: 'admin/users',
        component: lazy(() => import('@pages/admin/user')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN, ROLE_CODES.STAFF] }
    },
    {
        path: 'admin/roles',
        component: lazy(() => import('@pages/admin/roles')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },
    {
        path: 'admin/profile',
        component: lazy(() => import('@pages/admin/profile')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },



    {
        path: 'admin/staff',
        component: lazy(() => import('@pages/admin/staff')),
        meta: { requiresAuth: true, roles: [ROLE_CODES.ADMIN] }
    },
]

export default AdminRoutes
