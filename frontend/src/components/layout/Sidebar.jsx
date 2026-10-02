import { useState, createElement, useMemo } from 'react'
import { Menu, Drawer, Button, Avatar, Typography, Badge, Tooltip, Divider, Image } from 'antd'
import { useLocation, useNavigate } from 'react-router-dom'
import { useSelector } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { MenuFoldOutlined, MenuUnfoldOutlined, DashboardOutlined, UserOutlined, HomeOutlined, DollarOutlined, BarChartOutlined, ToolOutlined, CalendarOutlined, SettingOutlined, PhoneOutlined, BellOutlined, FileSearchOutlined, ClockCircleOutlined, CheckSquareOutlined, UploadOutlined, FileDoneOutlined, InfoCircleOutlined, AppstoreOutlined, BankOutlined, ApartmentOutlined, QuestionCircleOutlined, RocketOutlined, StarOutlined, ThunderboltOutlined, CrownOutlined, GlobalOutlined, UsergroupAddOutlined, HeartOutlined, FireOutlined, GiftOutlined, SafetyOutlined, TeamOutlined, BuildOutlined, FileTextOutlined, HistoryOutlined, NotificationOutlined, MessageOutlined, ProfileOutlined, LogoutOutlined } from '@ant-design/icons'
import { selectRolesForActiveCondo, getRole } from '../../store/slices/authSlice'
import { GrTechnology } from 'react-icons/gr'
import { FiStar } from 'react-icons/fi'
import { APP_NAME, NAV_ITEMS, ROLE_CODES, URL_AVATAR as LOGO_URL } from '../../constants'

// Enhanced Icon mapping with modern icons
const iconMap = {
  DashboardOutlined,
  UserOutlined,
  HomeOutlined,
  DollarOutlined,
  BarChartOutlined,
  ToolOutlined,
  CalendarOutlined,
  SettingOutlined,
  PhoneOutlined,
  BellOutlined,
  FileSearchOutlined,
  ClockCircleOutlined,
  CheckSquareOutlined,
  UploadOutlined,
  FileDoneOutlined,
  InfoCircleOutlined,
  AppstoreOutlined,
  BankOutlined,
  ApartmentOutlined,
  QuestionCircleOutlined,
  RocketOutlined,
  StarOutlined,
  ThunderboltOutlined,
  CrownOutlined,
  GlobalOutlined,
  UsergroupAddOutlined,
  HeartOutlined,
  FireOutlined,
  GiftOutlined,
  SafetyOutlined,
  TeamOutlined,
  BuildOutlined,
  FileTextOutlined,
  HistoryOutlined,
  NotificationOutlined,
  MessageOutlined,
  ProfileOutlined,
  LogoutOutlined
}

const { Text } = Typography

const Sidebar = ({ collapsed, isMobile = false }) => {
  const { t } = useTranslation()
  const location = useLocation()
  const navigate = useNavigate()
  const rolesForActiveCondo = useSelector(selectRolesForActiveCondo)
  const activeRole = useSelector(getRole)
  const [drawerVisible, setDrawerVisible] = useState(false)

  // Get menu items based on active role or first role for current condo
  const menuItemsData = useMemo(() => {
    const role = activeRole?.toLowerCase() || rolesForActiveCondo[0]?.toLowerCase()

    if (!role || role === ROLE_CODES.GUEST) {
      return NAV_ITEMS[ROLE_CODES.GUEST] || []
    }

    return NAV_ITEMS[role] || []
  }, [activeRole, rolesForActiveCondo])

  // Convert menu items to Ant Design format with enhanced styling
  const menuItems = useMemo(() =>
    menuItemsData.map(item => ({
      key: item.key,
      icon: iconMap[item.icon] ? createElement(iconMap[item.icon], {
        className: 'text-lg'
      }) : null,
      label: (
        <span className="font-medium transition-all duration-200">
          {t(item.label)}
        </span>
      ),
      onClick: () => {
        navigate(item.path)
        if (isMobile) {
          setDrawerVisible(false)
        }
      }
    })), [menuItemsData, t, navigate, isMobile]
  )

  // Get selected key from current path - optimized logic
  const selectedKey = useMemo(() => {
    const currentPath = location.pathname

    // First, try exact match
    const exactMatch = menuItemsData.find(item => item.path === currentPath)
    if (exactMatch) {
      return exactMatch.key
    }

    // Then, try prefix match (for nested routes)
    const prefixMatch = menuItemsData.find(item =>
      currentPath.startsWith(item.path + '/') && item.path !== '/'
    )
    if (prefixMatch) {
      return prefixMatch.key
    }

    // Default to first item
    const defaultKey = menuItemsData[0]?.key
    return defaultKey
  }, [location.pathname, menuItemsData])


  // Handle mobile drawer
  const showDrawer = () => setDrawerVisible(true)
  const hideDrawer = () => setDrawerVisible(false)

  // Don't show sidebar for guest users on desktop
  if (!isMobile && (!rolesForActiveCondo.length || rolesForActiveCondo.includes(ROLE_CODES.GUEST))) {
    return null
  }

  // Enhanced menu content with modern styling
  const menuContent = (
    <div className="px-3 py-4">
      <Menu
        mode="inline"
        selectedKeys={[selectedKey]}
        items={menuItems}
        className="border-0 bg-transparent sidebar-menu"
        style={{
          height: '100%',
          background: 'transparent'
        }}
        theme="light"
      />
    </div>
  )

  const BrandLogo = () => (
    <div className="flex items-center space-x-4">
      <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => navigate('/')}>
        <div className="relative">
          <Image src={LOGO_URL} alt={APP_NAME} width={48} height={48} className='object-contain rounded-md ' />
          {/* </div> */}
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-linear-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
            <FiStar className="text-white text-xs" />
          </div>
        </div>
        <div className="hidden sm:block">
          <h1 className="text-2xl font-bold bg-linear-to-r from-emerald-600 to-teal-600 dark:from-blue-400 dark:to-teal-200 bg-clip-text text-transparent mb-0">
            {APP_NAME}
          </h1>
        </div>
      </div>
    </div>
  )

  const roleIcons = {
    [ROLE_CODES.ADMIN]: <CrownOutlined className="text-white text-sm" />,
    [ROLE_CODES.STAFF]: <TeamOutlined className="text-white text-sm" />,
    [ROLE_CODES.CUSTOMER]: <UserOutlined className="text-white text-sm" />
  }

  if (isMobile) {
    return (
      <>
        <Button
          type="text"
          icon={collapsed ? <MenuUnfoldOutlined /> : <MenuFoldOutlined />}
          onClick={showDrawer}
          className="lg:hidden hover:bg-gray-100 transition-all duration-300 rounded-xl"
        />
        <Drawer
          title={
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 bg-linear-to-br from-emerald-500 to-teal-500 rounded-xl flex items-center justify-center">
                <RocketOutlined className="text-white text-lg" />
              </div>
              <div>
                <div className="font-bold text-gray-800">{APP_NAME}</div>
                <div className="text-sm text-gray-500">{t('app.sidebar.menu')}</div>
              </div>
            </div>
          }
          placement="left"
          onClose={hideDrawer}
          open={drawerVisible}
          width={280}
          className="mobile-sidebar-drawer p-0"
        >
          <div className="h-full bg-white dark:bg-gray-900">
            {menuContent}
          </div>
        </Drawer>
      </>
    )
  }

  return (
    <div className="h-full flex flex-col bg-white dark:bg-gray-900 transition-all duration-300">

      {/* Role Badge */}
      {!collapsed && activeRole && (
        <div className="px-4 py-2">

          <BrandLogo />
          <div className="flex items-center space-x-2 bg-linear-to-r from-blue-50 to-teal-50 dark:from-blue-900/30 dark:to-teal-900/30 rounded-xl p-3 border border-blue-200/50 dark:border-blue-700/50 mt-4">
            <div className="w-8 h-8 bg-linear-to-br from-blue-500 to-teal-500 rounded-lg flex items-center justify-center">
              {roleIcons[activeRole]}
            </div>
            <div>
              <Text className="text-sm font-semibold text-blue-700 dark:text-blue-300">
                {t(`roles.${activeRole.toLowerCase()}`)}
              </Text>
              <div className="text-xs text-blue-600 dark:text-blue-400">
                {t('app.currentRole')}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Menu Section */}
      <div className="flex-1 overflow-y-auto">
        {menuContent}
      </div>

      {/* Footer Section */}
      {/* <div className="p-4 border-t border-gray-200/50 dark:border-gray-700/50 bg-gray-50/90 dark:bg-gray-800/80 backdrop-blur-sm">
        {collapsed ? (
          <Tooltip title={t('nav.settings')} placement="right">
            <Button
              type="text"
              icon={<SettingOutlined />}
              className="w-full h-12 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300 rounded-xl text-gray-700 dark:text-white"
              onClick={() => navigate('/settings')}
            />
          </Tooltip>
        ) : (
          <Button
            type="text"
            icon={<SettingOutlined />}
            className="w-full h-12 hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300 rounded-xl flex items-center justify-start space-x-3 text-gray-700 dark:text-white"
            onClick={() => navigate('/settings')}
          >
            <SettingOutlined className="text-lg" />
            <span className="font-medium">{t('nav.settings')}</span>
          </Button>
        )}
      </div> */}
    </div>
  )
}

export default Sidebar