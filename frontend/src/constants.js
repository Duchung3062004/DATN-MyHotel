export const API_BASE_URL = import.meta.env.VITE_API_URL || '/api'


// Theme options
export const THEMES = {
    LIGHT: 'light',
    DARK: 'dark'
}

// Locale options
export const LOCALES = {
    EN: 'en',
    VI: 'vi'
}

export const ROLE_CODES = {
    ADMIN: 'admin',
    STAFF: 'staff',
    CUSTOMER: 'customer',
    GUEST: 'guest'
}

// Route paths
export const ROUTES = {
    HOME: '/',
    LOGIN: '/auth/login',
    REGISTER: '/auth/register',
    AUTH_GOOGLE_SUCCESS: '/auth/success',
    HOTELS: '/hotels',
    ROOMS: '/rooms',
    HOTEL_DETAIL: '/hotels/:id',
    SEARCH: '/search',
    ABOUT: '/about',
    CONTACT: '/contact',
    // Customer
    BOOKING_NEW: '/booking/new',
    CUSTOMER_BOOKINGS: '/my-bookings',
    BOOKING_DETAIL: '/bookings/:id',
    PAYMENT: '/payment/:bookingId',
    PAYMENT_PAGE: '/payment',
    PAYMENT_RETURN: '/payment/return',
    REVIEW: '/reviews/:bookingId',
    CUSTOMER_PROFILE: '/profile',
    MY_VOUCHERS: '/my-vouchers',
    NOTIFICATIONS: '/notifications',
    // Staff
    STAFF_DASHBOARD: '/staff/dashboard',
    STAFF_BOOKINGS: '/staff/bookings',
    STAFF_ROOMS: '/staff/rooms',
    STAFF_CHARGES: '/staff/charges',
    STAFF_INVOICES: '/staff/invoices',
    STAFF_CUSTOMERS: '/staff/customers',
    STAFF_INVENTORY: '/staff/inventory',
    STAFF_EXPENSES: '/staff/expenses',
    // Admin
    ADMIN_DASHBOARD: '/admin/dashboard',
}

export const VNP_RESPONSE_CODES = {
    '00': 'Giao dịch thành công',
    '07': 'Giao dịch bị nghi ngờ',
    '09': 'Thẻ chưa đăng ký Internet Banking',
    '10': 'Xác thực thông tin thẻ sai quá 3 lần',
    '11': 'Hết thời gian thanh toán',
    '12': 'Thẻ bị khóa',
    '24': 'Khách hàng hủy giao dịch',
    '51': 'Tài khoản không đủ số dư',
    '65': 'Vượt hạn mức giao dịch trong ngày',
    '75': 'Ngân hàng đang bảo trì',
    '97': 'Chữ ký không hợp lệ',
    '99': 'Lỗi không xác định'
}

export const URL_AVATAR = '/logo_none_text.png'
export const URL_BANNER = '/banner.png'
export const APP_NAME = import.meta.env.VITE_APP_NAME
export const GOOGLE_AUTH_URL = API_BASE_URL + '/auth/google';
// Navigation items by role
export const NAV_ITEMS = {
    [ROLE_CODES.ADMIN]: [
        // Dashboard
        { key: 'admin-dashboard', path: '/admin/dashboard', label: 'nav.dashboard', icon: 'DashboardOutlined' },

        // Booking & financials
        { key: 'admin-booking', path: '/admin/booking', label: 'nav.bookings', icon: 'CalendarOutlined' },
        { key: 'admin-vouchers', path: '/admin/vouchers', label: 'nav.vouchers', icon: 'GiftOutlined' },

        // Reports & reviews
        { key: 'admin-reviews', path: '/admin/reviews', label: 'nav.reviews', icon: 'StarOutlined' },

        // Hotel management
        { key: 'admin-hotels', path: '/admin/hotels', label: 'nav.hotels', icon: 'HomeOutlined' },
        { key: 'admin-room-types', path: '/admin/room-types', label: 'nav.roomTypes', icon: 'ApartmentOutlined' },
        { key: 'admin-rooms', path: '/admin/rooms', label: 'nav.rooms', icon: 'ApartmentOutlined' },
        { key: 'admin-hotel-items', path: '/admin/hotel-items', label: 'nav.hotelItems', icon: 'AppstoreOutlined' },
        { key: 'admin-supplies', path: '/admin/supplies', label: 'nav.warehouse', icon: 'BuildOutlined' },

        // User management
        { key: 'admin-users', path: '/admin/users', label: 'nav.users', icon: 'UserOutlined' },
        // { key: 'admin-staff', path: '/admin/staff', label: 'nav.staff', icon: 'TeamOutlined' },
        { key: 'admin-roles', path: '/admin/roles', label: 'nav.roles', icon: 'SafetyOutlined' },

        // Settings
        // { key: 'admin-settings', path: '/admin/settings', label: 'nav.settings', icon: 'SettingOutlined' }
        { key: 'admin-profile', path: '/admin/profile', label: 'nav.profile', icon: 'UserOutlined' }
    ],
    [ROLE_CODES.STAFF]: [
        { key: 'staff-dashboard', path: '/staff/dashboard', label: 'nav.dashboard', icon: 'DashboardOutlined' },
        { key: 'staff-bookings', path: '/staff/bookings', label: 'nav.bookings', icon: 'CalendarOutlined' },
        { key: 'staff-rooms', path: '/staff/rooms', label: 'nav.rooms', icon: 'ApartmentOutlined' },
    ],
    [ROLE_CODES.CUSTOMER]: [
        { key: 'customer-bookings', path: '/my-bookings', label: 'nav.myBookings', icon: 'CalendarOutlined' },
        { key: 'customer-profile', path: '/profile', label: 'nav.profile', icon: 'UserOutlined' },
        { key: 'customer-vouchers', path: '/my-vouchers', label: 'nav.myVouchers', icon: 'GiftOutlined' },
        // { key: 'customer-notifications', path: '/notifications', label: 'nav.notifications', icon: 'BellOutlined' }
    ],
    [ROLE_CODES.GUEST]: [
        { key: 'home', path: '/', label: 'nav.home', icon: 'HomeOutlined' },
        { key: 'hotels', path: '/hotels', label: 'nav.hotels', icon: 'HomeOutlined' },
        { key: 'about', path: '/about', label: 'nav.about', icon: 'InfoCircleOutlined' },
        { key: 'contact', path: '/contact', label: 'nav.contact', icon: 'PhoneOutlined' }
    ]
}

export const ADMIN_ROUTES = {
    DASHBOARD: '/admin/dashboard',
    HOTELS: '/admin/hotels',
    ROOM_TYPES: '/admin/room-types',
    ROOMS: '/admin/rooms',
    USERS: '/admin/users',
    STAFF: '/admin/staff',
    ROLES: '/admin/roles',
    VOUCHERS: '/admin/vouchers',
    HOTEL_ITEMS: '/admin/hotel-items',
    SUPPLIES: '/admin/supplies',
    REPORT_REVENUE: '/admin/reports/revenue',
    REPORT_BOOKINGS: '/admin/reports/bookings',
    REPORT_CUSTOMERS: '/admin/reports/customers',
    REVIEWS: '/admin/reviews',
    SETTINGS: '/admin/settings'
}

export const BUILDING = {
    BD_1: "https://res.cloudinary.com/oceanmind/image/upload/v1760804588/images_u7fopt.jpg",
    BD_2: "https://res.cloudinary.com/oceanmind/image/upload/v1760805977/mau-noi-that-can-ho-ocean-park-01-2-phong-ngu_bibbhd.jpg",
    BD_3: "https://res.cloudinary.com/oceanmind/image/upload/v1760805868/tien-do-thuc-te-ban-giao-can-ho-chung-cu-west-gate-binh-chanh-28_1689856906_nrj387.jpg",
    BD_4: "https://res.cloudinary.com/oceanmind/image/upload/v1760804571/saphire-vinhomes-ocean-park-17181524220761839959840-0-0-531-850-crop-17181524478041966480218_sihusn.webp",
    ROOMDEFAULT: "https://res.cloudinary.com/oceanmind/image/upload/v1760805977/mau-noi-that-can-ho-ocean-park-01-2-phong-ngu_bibbhd.jpg",
}

export const CLOUDINARY_CLOUD_NAME = import.meta.env.VITE_CLOUDINARY_CLOUD_NAME;
export const CLOUDINARY_UPLOAD_PRESET = import.meta.env.VITE_CLOUDINARY_UPLOAD_PRESET;