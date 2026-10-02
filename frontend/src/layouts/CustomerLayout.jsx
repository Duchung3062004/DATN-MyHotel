import { Layout, Dropdown, Badge, Avatar } from 'antd'
import { Link, Outlet, useNavigate } from 'react-router-dom'
import { useTranslation } from 'react-i18next'
import { UserOutlined, BellOutlined, SettingOutlined, LogoutOutlined } from '@ant-design/icons'
import ThemeToggle from '@components/ui/ThemeToggle'
import LanguageToggle from '@components/ui/LanguageToggle'
import { APP_NAME, ROUTES, URL_AVATAR } from '@constants'
import { useDispatch, useSelector } from 'react-redux'
import { logout, selectUser } from '@store/slices/authSlice'
import PublicFooter from '@/components/layout/Footer'

const { Header, Content, Footer } = Layout

const CustomerLayout = () => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()
  const user = useSelector(selectUser)

  const userMenuItems = [
    { key: 'profile', icon: <UserOutlined />, label: t('nav.profile'), onClick: () => navigate(ROUTES.CUSTOMER_PROFILE) },
    { key: 'bookings', icon: <SettingOutlined />, label: t('nav.myBookings'), onClick: () => navigate(ROUTES.CUSTOMER_BOOKINGS) },
    { type: 'divider' },
    { key: 'logout', icon: <LogoutOutlined />, label: t('app.navbar.logout'), danger: true, onClick: () => { dispatch(logout()); navigate(ROUTES.HOME) } },
  ]

  return (
    <Layout className="min-h-screen! bg-gray-50! dark:bg-gray-900!">
      <Header className="bg-white! dark:bg-gray-800! shadow-sm! border-b! border-gray-200! dark:border-gray-700! sticky! top-0! z-10!">
        <div className="max-w-7xl mx-auto px-4 flex items-center justify-between h-16">
          <Link to={ROUTES.HOME} className="flex items-center gap-2">
            <img src={URL_AVATAR} alt="" className="h-10 w-10 rounded-lg object-cover" />
            <span className="text-xl font-semibold text-gray-900 dark:text-white">{APP_NAME}</span>
          </Link>
          <nav className="hidden md:flex items-center gap-6">
            <Link to={ROUTES.HOTELS} className="text-gray-600 dark:text-gray-400 hover:text-primary">{t('nav.hotels')}</Link>
            <Link to={ROUTES.CUSTOMER_BOOKINGS} className="text-gray-600 dark:text-gray-400 hover:text-primary">{t('nav.myBookings')}</Link>
            <Link to={ROUTES.MY_VOUCHERS} className="text-gray-600 dark:text-gray-400 hover:text-primary">{t('nav.myVouchers')}</Link>
          </nav>
          <div className="flex items-center gap-3">
            <LanguageToggle />
            <ThemeToggle />
            {/* <Badge count={0} size="small">
              <Link to={ROUTES.NOTIFICATIONS} className="text-gray-600 dark:text-gray-400 p-1">
                <BellOutlined className="text-lg" />
              </Link>
            </Badge> */}
            <Dropdown menu={{ items: userMenuItems }} placement="bottomRight" trigger={['click']}>
              <Avatar
                src={user?.avatarURL}
                icon={!user?.avatarURL && <UserOutlined />}
                className="cursor-pointer! bg-primary!"
              >
                {user?.fullName?.[0]?.toUpperCase()}
              </Avatar>
            </Dropdown>
          </div>
        </div>
      </Header>
      <Content className="flex-1 p-4 md:p-6">
        <div className="max-w-7xl mx-auto">
          <Outlet />
        </div>
      </Content>
      {/* <Footer className="text-center! bg-white! dark:bg-gray-800! border-t! border-gray-200! dark:border-gray-700! text-gray-600! dark:text-gray-400! py-4!">
        © {new Date().getFullYear()} {APP_NAME}
      </Footer> */}

      <PublicFooter />
    </Layout>
  )
}

export default CustomerLayout
