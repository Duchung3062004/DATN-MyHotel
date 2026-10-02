import { useState, useEffect } from 'react'
import { FiUser, FiLogOut, FiBell, FiSettings, FiChevronDown, FiHome, FiShield, FiGlobe, FiUsers, FiSearch, FiMaximize, FiMinimize, FiHelpCircle, FiMenu, FiX, FiStar, } from 'react-icons/fi'
import { useNavigate } from 'react-router-dom'
import { useSelector, useDispatch } from 'react-redux'
import { useTranslation } from 'react-i18next'
import { selectUser, getRole, logout } from '../../store/slices/authSlice'
import { APP_NAME, ROLE_CODES, URL_AVATAR } from '../../constants'
import ThemeToggle from '../ui/ThemeToggle'
import LanguageToggle from '../ui/LanguageToggle'
import { Image } from 'antd'



const Navbar = ({ collapsed, onCollapse }) => {
  const { t } = useTranslation()
  const navigate = useNavigate()
  const dispatch = useDispatch()

  const user = useSelector(selectUser)
  const activeRole = useSelector(getRole)

  // const [notificationCount] = useState(3)
  const [isFullscreen, setIsFullscreen] = useState(false)
  const [userMenuOpen, setUserMenuOpen] = useState(false)
  const [roleMenuOpen, setRoleMenuOpen] = useState(false)

  const handleLogout = () => {
    dispatch(logout())
    navigate('/')
  }

  const handleFullscreen = () => {
    if (!document.fullscreenElement) {
      document.documentElement.requestFullscreen()
      setIsFullscreen(true)
    } else {
      document.exitFullscreen()
      setIsFullscreen(false)
    }
  }

  useEffect(() => {
    const handleFullscreenChange = () => setIsFullscreen(!!document.fullscreenElement)
    document.addEventListener('fullscreenchange', handleFullscreenChange)
    return () => document.removeEventListener('fullscreenchange', handleFullscreenChange)
  }, [])
  const UserMenu = () => (
    <div className="relative">
      <button
        onClick={() => setUserMenuOpen(!userMenuOpen)}
        className="flex items-center space-x-3 cursor-pointer hover:bg-gray-50 dark:hover:bg-gray-700 rounded-2xl px-4 py-2 transition-all duration-300 group"
      >
        <div className="relative">
          <div className="w-10 h-10 bg-linear-to-br from-emerald-500 to-teal-500 rounded-full flex items-center justify-center border-2 border-emerald-200 group-hover:border-emerald-300 transition-all duration-300">
            <FiUser className="text-white w-5 h-5" />
          </div>
          <div className="absolute -bottom-1 -right-1 w-4 h-4 bg-linear-to-r from-green-400 to-emerald-500 rounded-full border-2 border-white"></div>
        </div>
        <div className="hidden lg:block">
          <p className="text-sm font-semibold text-gray-800 dark:text-white">{user.name}</p>
          <p className="text-xs text-gray-500 dark:text-gray-400">{t(`roles.${activeRole?.toLowerCase()}`)}</p>
        </div>
        <FiChevronDown className="text-gray-400 group-hover:text-gray-600 transition-colors duration-300" />
      </button>

      {userMenuOpen && (
        <div className="absolute top-full right-0 mt-2 w-64 bg-white dark:bg-gray-800 rounded-xl shadow-lg border border-gray-200 dark:border-gray-700 py-2 z-50">
          {[
            { icon: <FiUser className="w-4 h-4 text-gray-600 dark:text-gray-400" />, label: t('app.navbar.profile'), action: () => navigate('/profile') },
          ].map((item, index) => (
            <button
              key={index}
              onClick={() => { item.action(); setUserMenuOpen(false) }}
              className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-gray-50 dark:hover:bg-gray-700 transition-colors duration-200"
            >
              {item.icon}
              <span className="text-sm font-medium text-gray-600 dark:text-gray-400">{item.label}</span>
            </button>
          ))}
          <div className="border-t border-gray-200 dark:border-gray-700 my-2"></div>
          <button
            onClick={() => { handleLogout(); setUserMenuOpen(false) }}
            className="w-full flex items-center space-x-3 px-4 py-3 hover:bg-red-50 dark:hover:bg-red-900/20 transition-colors duration-200 text-red-600 dark:text-red-400"
          >
            <FiLogOut className="w-4 h-4 text-gray-800 dark:text-white" />
            <span className="text-sm font-medium text-gray-800 dark:text-white">{t('app.navbar.logout')}</span>
          </button>
        </div>
      )}
    </div>
  )
  const BrandLogo = () => (
    <div className="flex items-center space-x-4">
      <div className="flex items-center space-x-4 cursor-pointer group" onClick={() => navigate('/')}>
        <div className="relative">
          {/* <div className="w-12 h-12 bg-gradient-to-br from-emerald-500 via-teal-500 to-cyan-500 rounded-2xl flex items-center justify-center shadow-lg group-hover:shadow-xl transition-all duration-300 group-hover:scale-105"> */}
          <Image src={URL_AVATAR} alt={APP_NAME} width={48} height={48} className='object-contain rounded-md ' />
          {/* </div> */}
          <div className="absolute -top-1 -right-1 w-4 h-4 bg-linear-to-r from-yellow-400 to-orange-500 rounded-full flex items-center justify-center">
            <FiStar className="text-white text-xs" />
          </div>
        </div>
        <div className="hidden sm:block">
          <h1 className="text-2xl font-bold text-gray-800 bg-linear-to-r from-emerald-600 to-teal-600 dark:from-blue-400 dark:to-teal-200 bg-clip-text text-transparent mb-0">
            {APP_NAME}
          </h1>
          <p className="text-sm text-gray-500 dark:text-gray-300 font-medium">{t('app.tagline')}</p>
        </div>
      </div>
    </div>
  )
  if (!user) {
    return (
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center space-x-6">
          <BrandLogo />
        </div>
        <div className="flex items-center space-x-4">
          <div className="hidden sm:flex items-center space-x-2">
            <LanguageToggle />
            <ThemeToggle />
          </div>
          <div className="w-px h-8 bg-gray-200 hidden sm:block" />
          <button
            onClick={() => navigate('/auth/login')}
            className="bg-linear-to-r from-emerald-500 to-teal-500 hover:from-emerald-600 hover:to-teal-600 text-white px-6 py-2 rounded-xl font-semibold shadow-lg hover:shadow-xl transition-all duration-300"
          >
            {t('auth.login')}
          </button>
        </div>
      </header>
    )
  }

  return (
    <>
      <header className="bg-white/80 dark:bg-gray-800/80 backdrop-blur-xl border-b border-gray-200/50 dark:border-gray-700/50 px-4 lg:px-8 flex items-center justify-between sticky top-0 z-50 shadow-sm">
        <div className="flex items-center space-x-6">
          <button
            onClick={onCollapse}
            className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300 rounded-xl w-12 h-12 flex items-center justify-center"
            title={collapsed ? t('app.navbar.expandSidebar') : t('app.navbar.collapseSidebar')}
          >
            {collapsed ? <FiMenu className="w-5 h-5" /> : <FiX className="w-5 h-5" />}
          </button>
        </div>

        <div className="flex items-center space-x-2">
          <div className="hidden sm:block"><LanguageToggle size={1} /></div>
          <div className="hidden sm:block"><ThemeToggle size={1} /></div>

          <button
            onClick={handleFullscreen}
            className="hover:bg-gray-100 dark:hover:bg-gray-700 transition-all duration-300 rounded-xl w-12 h-12 flex items-center justify-center"
            title={isFullscreen ? t('app.navbar.exitFullscreen') : t('app.navbar.fullscreen')}
          >
            {isFullscreen ? <FiMinimize className="w-5 h-5" /> : <FiMaximize className="w-5 h-5" />}
          </button>

          {/* <div className="relative">
            <button className="hover:bg-gray-100 transition-all duration-300 rounded-xl w-12 h-12 flex items-center justify-center relative">
              <FiBell className="w-5 h-5" />
              {notificationCount > 0 && (
                <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full w-5 h-5 flex items-center justify-center">
                  {notificationCount}
                </span>
              )}
            </button>
          </div> */}

          <div className="w-px h-8 bg-gray-200 dark:bg-gray-700 mx-2" />
          <UserMenu />

        </div>
      </header>

      {(userMenuOpen || roleMenuOpen) && (
        <div
          className="fixed inset-0 z-40"
          onClick={() => {
            setUserMenuOpen(false)
            setRoleMenuOpen(false)
          }}
        />
      )}
    </>
  )
}

export default Navbar