import { Avatar, Badge, Col, Dropdown, Layout, Menu, Row } from "antd"
import { UserOutlined, BellOutlined, SettingOutlined, LogoutOutlined, CalendarOutlined, GiftOutlined, DashboardOutlined } from '@ant-design/icons'
import ThemeToggle from "@components/ui/ThemeToggle"
import LanguageToggle from "@components/ui/LanguageToggle"
import { useTranslation } from "react-i18next"
import { Link, Outlet, useNavigate, useLocation } from "react-router-dom"
import { APP_NAME, ROUTES, URL_AVATAR } from "@constants"
import BtnTemplateBlue from "@components/button/BtnTemplateBlue"
import { useDispatch, useSelector } from "react-redux"
import { logout, selectIsAuthenticated, selectUser } from "@store/slices/authSlice"
import { selectRole } from "../store/slices/authSlice"
import { ROLE_CODES } from "../constants"
import PublicFooter from "@/components/layout/Footer"
import HotelAssistant from "@/components/assistant/HotelAssistant"

const { Header, Content, Footer } = Layout

export default function UserLayout() {
    const { t } = useTranslation()
    const navigate = useNavigate()
    const location = useLocation()
    const dispatch = useDispatch()
    const role = useSelector(selectRole)
    const normalizedRole = (role || '').toLowerCase()

    // Redux auth state
    const isAuthenticated = useSelector(selectIsAuthenticated)
    const user = useSelector(selectUser)

    const activeSection = location.pathname === '/' ? '/' : ''

    const getSelectedKeys = () => {
        if (location.pathname === '/' && activeSection) {
            return [activeSection]
        }
        return [location.pathname]
    }

    const handleLogout = () => {
        dispatch(logout())
        navigate(ROUTES.HOME)
    }

    // Menu items for navigation - always visible
    const publicMenuItems = [
        {
            key: '/',
            label: <Link to="/"><span>{t('nav.home')}</span></Link>,
        },
        // {
        //     key: '/hotels',
        //     label: <Link to={ROUTES.HOTELS}><span>{t('nav.hotels')}</span></Link>,
        // },
        {
            key: '/rooms',
            label: <Link to="/rooms"><span>{t('nav.room')}</span></Link>,
        },
        {
            key: '/about',
            label: <Link to={ROUTES.ABOUT}><span>{t('nav.about')}</span></Link>,
        },
        {
            key: '/contact',
            label: <Link to={ROUTES.CONTACT}><span>{t('nav.contact')}</span></Link>,
        },
    ]

    // Additional menu items for authenticated users
    const authenticatedMenuItems = isAuthenticated && role.toLowerCase() === ROLE_CODES.CUSTOMER ? [
        {
            key: '/my-bookings',
            label: <Link to={ROUTES.CUSTOMER_BOOKINGS}><span>{t('nav.myBookings')}</span></Link>,
        },
        // {
        //     key: '/my-vouchers',
        //     label: <Link to={ROUTES.MY_VOUCHERS}><span>{t('nav.myVouchers')}</span></Link>,
        // },
    ] : []

    const menuItems = [...publicMenuItems, ...authenticatedMenuItems]

    // User dropdown menu items
    const userMenuItems = [
        {
            key: 'profile',
            icon: <UserOutlined />,
            label: t('nav.profile'),
            onClick: () => navigate(ROUTES.CUSTOMER_PROFILE)
        },
        {
            key: 'bookings',
            icon: <CalendarOutlined />,
            label: t('nav.myBookings'),
            onClick: () => navigate(ROUTES.CUSTOMER_BOOKINGS)
        },
        // {
        //     key: 'vouchers',
        //     icon: <GiftOutlined />,
        //     label: t('nav.myVouchers'),
        //     onClick: () => navigate(ROUTES.MY_VOUCHERS)
        // },
        { type: 'divider' },
        {
            key: 'logout',
            icon: <LogoutOutlined />,
            label: t('app.navbar.logout'),
            danger: true,
            onClick: handleLogout
        },
    ]

    return (
        <Layout className="min-h-screen! bg-[#c9e8ffbd]! dark:bg-[#020d15f2]!">
            <Header className='header-container'>
                <Row className="header-content" align="middle">
                    {/* Logo */}
                    <Col span={6} lg={6} sm={12} className="logo-section d-flex align-items-center justify-content-center">
                        <div className="flex items-center justify-center">
                            <Link to="/" className="flex items-center justify-center">
                                <div className="logo-container relative">
                                    <Avatar src={URL_AVATAR} size={45} className="border-4 border-white shadow-lg" />
                                </div>
                                <div className="text-2xl font-bold ml-4">
                                    <span className="text-white">{APP_NAME}</span>
                                </div>
                            </Link>
                        </div>
                    </Col>

                    <Col span={12} className="nav-section">
                        <Menu
                            mode="horizontal"
                            selectedKeys={getSelectedKeys()}
                            items={menuItems}
                            className="nav-menu"
                        />
                    </Col>

                    {/* Right Controls */}
                    <Col span={6} lg={6} sm={12}>
                        <div className="flex items-center justify-center gap-4">

                            {(normalizedRole === ROLE_CODES.ADMIN || normalizedRole === ROLE_CODES.STAFF) && (
                                <div>
                                    <Link
                                        to={normalizedRole === ROLE_CODES.ADMIN ? ROUTES.ADMIN_DASHBOARD : ROUTES.STAFF_DASHBOARD}
                                        className="flex items-center gap-2 px-3 py-2 rounded-full bg-white/15 border border-white/30 text-white hover:bg-white/25 transition-all duration-200 shadow-sm backdrop-blur-sm"
                                    >
                                        <DashboardOutlined className="text-white!" />
                                        <span className="text-xs font-semibold tracking-wide text-white min-w-25">
                                            {t('nav.dashboard')}
                                        </span>
                                    </Link>
                                </div>
                            )}

                            <LanguageToggle size={1} />
                            <ThemeToggle size={1} />

                            {isAuthenticated ? (
                                <>
                                    {/* Notifications */}
                                    {/* <Badge count={0} size="small">
                                        <Link to={ROUTES.NOTIFICATIONS} className="text-white hover:text-gray-200 p-1">
                                            <BellOutlined className="text-lg" />
                                        </Link>
                                    </Badge> */}

                                    {/* User Dropdown */}
                                    <Dropdown
                                        menu={{ items: userMenuItems }}
                                        placement="bottomRight"
                                        trigger={['click']}
                                    >
                                        <Avatar
                                            src={user?.avatarURL}
                                            icon={!user?.avatarURL && <UserOutlined />}
                                            className="cursor-pointer! bg-primary! border-2 border-white min-w-10!"
                                            size={40}
                                        >
                                            {user?.fullName?.[0]?.toUpperCase()}
                                        </Avatar>
                                    </Dropdown>
                                </>
                            ) : (
                                <BtnTemplateBlue
                                    text={t('auth.login')}
                                    onClick={() => navigate(ROUTES.LOGIN)}
                                    size={1}
                                />
                            )}
                        </div>
                    </Col>
                </Row>
            </Header>

            <Content className="flex-1">
                <Outlet />
            </Content>

            {/* <Footer className="text-center bg-gray-800 text-gray-300 dark:bg-white dark:text-gray-600 border-t">
                © {new Date().getFullYear()} {APP_NAME}
            </Footer> */}

            <PublicFooter />
            {/* Đổi tài khoản thì xoá hội thoại cũ, tránh giữ thông tin booking cá nhân. */}
            <HotelAssistant key={user?.id || 'guest'} />
        </Layout>
    )
}
