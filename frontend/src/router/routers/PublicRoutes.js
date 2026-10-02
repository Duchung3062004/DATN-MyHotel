import { lazy } from 'react'

// Paths relative to parent path="/" so full paths: /, /hotels, /hotels/:id, etc.
const PublicRoutes = [
    { path: '', component: lazy(() => import('@pages/public/home')) },
    { path: 'payment', component: lazy(() => import('@pages/PaymentPage')) },
    { path: 'payment/return', component: lazy(() => import('@pages/PaymentReturn')) },
    {
        path: 'hotels',
        component: lazy(() => import('@pages/public/hotels')),
    },
    { path: 'hotels/:id', component: lazy(() => import('@pages/public/hotel-detail')) },
    { path: 'search', component: lazy(() => import('@pages/public/search')) },
    { path: 'about', component: lazy(() => import('@pages/public/about')) },
    { path: 'contact', component: lazy(() => import('@pages/public/contact')) },
    { path: 'rooms', component: lazy(() => import('@pages/public/room')) },
    { path: 'rooms/:id', component: lazy(() => import('@pages/public/detail-room')) },
]

export default PublicRoutes
