import { useState, useEffect } from 'react'
import { useTranslation } from 'react-i18next'
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion'
import { FaUserShield, FaUserTie, FaUser, FaHotel, FaArrowLeft } from 'react-icons/fa'
import { MdAdminPanelSettings, MdWork, MdPerson } from 'react-icons/md'
import LanguageToggle from '../../../components/ui/LanguageToggle'
import ThemeToggle from '../../../components/ui/ThemeToggle'
import AdminLogin from './AdminLogin'
import EmployeeLogin from './EmployeeLogin'
import Login from './Login'

const ROLES = {
    ADMIN: 'admin',
    EMPLOYEE: 'employee',
    USER: 'user'
}

const ManageLogin = () => {
    const { t } = useTranslation()
    const [selectedRole, setSelectedRole] = useState(null)
    const [showRoleSelection, setShowRoleSelection] = useState(false)

    useEffect(() => {
        // Đọc role từ localStorage
        const savedRole = localStorage.getItem('selectedRole')
        if (savedRole && Object.values(ROLES).includes(savedRole)) {
            setSelectedRole(savedRole)
        } else {
            setShowRoleSelection(true)
        }
    }, [])

    const handleRoleSelect = (role) => {
        localStorage.setItem('selectedRole', role)
        setSelectedRole(role)
        setShowRoleSelection(false)
    }

    const handleBackToRoleSelection = () => {
        localStorage.removeItem('selectedRole')
        setSelectedRole(null)
        setShowRoleSelection(true)
    }

    // Hiển thị trang login tương ứng với role
    if (selectedRole && !showRoleSelection) {
        return (
            <div className="relative w-[-webkit-fill-available]">
                {/* Back button */}
                <motion.button
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={handleBackToRoleSelection}
                    className="fixed top-6 left-6 z-50 flex items-center gap-2 px-4 py-2 bg-white/80 dark:bg-gray-800/80 backdrop-blur-lg rounded-xl shadow-lg hover:shadow-xl transition-all"
                >
                    <FaArrowLeft className="text-gray-600 dark:text-gray-300" />
                    <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                        {t('auth.changeRole')}
                    </span>
                </motion.button>

                {/* Render login page based on role */}
                <AnimatePresence mode="wait">
                    {selectedRole === ROLES.ADMIN && <AdminLogin key="admin" />}
                    {selectedRole === ROLES.EMPLOYEE && <EmployeeLogin key="employee" />}
                    {selectedRole === ROLES.USER && <Login key="user" />}
                </AnimatePresence>
            </div>
        )
    }

    // Role selection cards
    const roles = [
        {
            id: ROLES.ADMIN,
            title: t('auth.adminTitle'),
            subtitle: t('auth.adminPortal'),
            description: t('auth.adminSubtitle'),
            icon: <FaUserShield className="text-6xl" />,
            secondaryIcon: <MdAdminPanelSettings className="text-4xl" />,
            gradient: 'from-red-500 via-orange-500 to-amber-500',
            hoverGradient: 'hover:from-red-600 hover:via-orange-600 hover:to-amber-600',
            bgPattern: 'bg-gradient-to-br from-red-50 to-orange-50 dark:from-red-900/20 dark:to-orange-900/20'
        },
        {
            id: ROLES.EMPLOYEE,
            title: t('auth.employeeTitle'),
            subtitle: t('auth.employeePortal'),
            description: t('auth.employeeSubtitle'),
            icon: <FaUserTie className="text-6xl" />,
            secondaryIcon: <MdWork className="text-4xl" />,
            gradient: 'from-green-500 via-emerald-500 to-teal-500',
            hoverGradient: 'hover:from-green-600 hover:via-emerald-600 hover:to-teal-600',
            bgPattern: 'bg-gradient-to-br from-green-50 to-emerald-50 dark:from-green-900/20 dark:to-emerald-900/20'
        },
        {
            id: ROLES.USER,
            title: t('auth.guestTitle'),
            subtitle: t('auth.guestPortal'),
            description: t('auth.guestSubtitle'),
            icon: <FaUser className="text-6xl" />,
            secondaryIcon: <MdPerson className="text-4xl" />,
            gradient: 'from-blue-500 via-indigo-500 to-purple-500',
            hoverGradient: 'hover:from-blue-600 hover:via-indigo-600 hover:to-purple-600',
            bgPattern: 'bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-900/20 dark:to-indigo-900/20'
        }
    ]

    const containerVariants = {
        hidden: { opacity: 0 },
        visible: {
            opacity: 1,
            transition: {
                delayChildren: 0.3,
                staggerChildren: 0.2
            }
        }
    }

    const cardVariants = {
        hidden: { y: 50, opacity: 0 },
        visible: {
            y: 0,
            opacity: 1,
            transition: {
                type: 'spring',
                stiffness: 100,
                damping: 12
            }
        }
    }

    const floatingVariants = {
        animate: {
            y: [-20, 20, -20],
            rotate: [0, 5, 0, -5, 0],
            transition: {
                duration: 8,
                repeat: Infinity,
                ease: 'easeInOut'
            }
        }
    }

    return (
        <div className="min-h-screen flex items-center justify-center relative overflow-hidden bg-gradient-to-br from-gray-50 via-blue-50 to-purple-50 dark:from-gray-900 dark:via-gray-800 dark:to-gray-900 w-[-webkit-fill-available]">
            {/* Language and Theme Toggles */}
            <div className="fixed top-6 right-6 z-50 flex items-center gap-3">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.2 }}
                >
                    <ThemeToggle />
                </motion.div>
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.3 }}
                >
                    <LanguageToggle />
                </motion.div>
            </div>

            {/* Animated Background */}
            <div className="absolute inset-0 overflow-hidden">
                <motion.div
                    animate={{
                        scale: [1, 1.2, 1],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 8,
                        repeat: Infinity,
                        ease: 'easeInOut'
                    }}
                    className="absolute -top-40 -left-40 w-96 h-96 bg-blue-400 dark:bg-blue-600 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.3, 1],
                        opacity: [0.3, 0.5, 0.3],
                    }}
                    transition={{
                        duration: 10,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 1
                    }}
                    className="absolute -bottom-40 -right-40 w-96 h-96 bg-purple-400 dark:bg-purple-600 rounded-full blur-3xl"
                />
                <motion.div
                    animate={{
                        scale: [1, 1.1, 1],
                        opacity: [0.2, 0.4, 0.2],
                    }}
                    transition={{
                        duration: 12,
                        repeat: Infinity,
                        ease: 'easeInOut',
                        delay: 2
                    }}
                    className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 w-[600px] h-[600px] bg-indigo-300 dark:bg-indigo-700 rounded-full blur-3xl"
                />
            </div>

            {/* Floating Icons */}
            <motion.div
                variants={floatingVariants}
                animate="animate"
                className="absolute top-20 left-20 text-blue-400/30 dark:text-blue-300/20"
            >
                <FaHotel size={80} />
            </motion.div>

            {/* Main Content */}
            <motion.div
                variants={containerVariants}
                initial="hidden"
                animate="visible"
                className="w-full max-w-7xl mx-auto px-4 z-10"
            >
                {/* Header */}
                <motion.div
                    initial={{ y: -50, opacity: 0 }}
                    animate={{ y: 0, opacity: 1 }}
                    transition={{ duration: 0.6 }}
                    className="text-center mb-12"
                >
                    <motion.div
                        initial={{ scale: 0 }}
                        animate={{ scale: 1 }}
                        transition={{ type: 'spring', stiffness: 200, delay: 0.2 }}
                        className="inline-block mb-6"
                    >
                        <div className="w-24 h-24 mx-auto bg-gradient-to-br from-blue-500 via-indigo-500 to-purple-600 rounded-3xl flex items-center justify-center shadow-2xl">
                            <FaHotel className="text-white text-5xl" />
                        </div>
                    </motion.div>

                    <motion.h1
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.4 }}
                        className="text-5xl md:text-6xl font-bold bg-gradient-to-r from-blue-600 via-indigo-600 to-purple-600 bg-clip-text text-transparent mb-4"
                    >
                        {t('auth.hotelManagement')} System
                    </motion.h1>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.5 }}
                        className="text-xl text-gray-600 dark:text-gray-300 mb-2"
                    >
                        {t('auth.selectRole')}
                    </motion.p>

                    <motion.p
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ delay: 0.6 }}
                        className="text-sm text-gray-500 dark:text-gray-400"
                    >
                        {t('auth.selectRoleSubtitle')}
                    </motion.p>
                </motion.div>

                {/* Role Cards */}
                <motion.div
                    variants={containerVariants}
                    className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto"
                >
                    {roles.map((role) => (
                        <motion.div
                            key={role.id}
                            variants={cardVariants}
                            whileHover={{ scale: 1.05, y: -10 }}
                            whileTap={{ scale: 0.95 }}
                            onClick={() => handleRoleSelect(role.id)}
                            className="cursor-pointer group"
                        >
                            <div className={`relative overflow-hidden rounded-3xl shadow-2xl transition-all duration-500 ${role.bgPattern} p-8 h-full`}>
                                {/* Gradient Overlay on Hover */}
                                <div className={`absolute inset-0 bg-gradient-to-br ${role.gradient} opacity-0 group-hover:opacity-90 transition-opacity duration-500`} />

                                {/* Content */}
                                <div className="relative z-10">
                                    {/* Icon Section */}
                                    <div className="flex justify-between items-start mb-6">
                                        <motion.div
                                            whileHover={{ rotate: 360 }}
                                            transition={{ duration: 0.6 }}
                                            className="text-gray-700 dark:text-gray-300 group-hover:text-white transition-colors"
                                        >
                                            {role.icon}
                                        </motion.div>
                                        <motion.div
                                            initial={{ rotate: 0 }}
                                            whileHover={{ rotate: 180 }}
                                            transition={{ duration: 0.4 }}
                                            className="text-gray-500 dark:text-gray-400 group-hover:text-white/80 transition-colors"
                                        >
                                            {role.secondaryIcon}
                                        </motion.div>
                                    </div>

                                    {/* Text Content */}
                                    <div className="space-y-3">
                                        <h3 className="text-3xl font-bold text-gray-800 dark:text-white group-hover:text-white transition-colors">
                                            {role.title}
                                        </h3>
                                        <p className="text-sm font-medium text-gray-600 dark:text-gray-300 group-hover:text-white/90 transition-colors uppercase tracking-wider">
                                            {role.subtitle}
                                        </p>
                                        <p className="text-gray-600 dark:text-gray-400 group-hover:text-white/80 transition-colors">
                                            {role.description}
                                        </p>
                                    </div>

                                    {/* Button */}
                                    <motion.div
                                        className="mt-8"
                                        whileHover={{ x: 5 }}
                                    >
                                        <div className={`inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r ${role.gradient} ${role.hoverGradient} text-white rounded-xl font-semibold shadow-lg group-hover:shadow-2xl transition-all`}>
                                            <span>{t('auth.login')}</span>
                                            <motion.span
                                                animate={{ x: [0, 5, 0] }}
                                                transition={{ duration: 1.5, repeat: Infinity }}
                                            >
                                                →
                                            </motion.span>
                                        </div>
                                    </motion.div>
                                </div>

                                {/* Decorative Elements */}
                                <div className="absolute -bottom-12 -right-12 w-32 h-32 bg-white/10 rounded-full blur-2xl group-hover:bg-white/20 transition-all" />
                                <div className="absolute -top-8 -left-8 w-24 h-24 bg-white/10 rounded-full blur-xl group-hover:bg-white/20 transition-all" />
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* Footer */}
                <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 1 }}
                    className="text-center mt-12 text-gray-600 dark:text-gray-400"
                >
                    <p className="text-sm">
                        © 2025 {t('auth.hotelManagement')} System. {t('auth.allRightsReserved')}.
                    </p>
                </motion.div>
            </motion.div>
        </div>
    )
}

export default ManageLogin
