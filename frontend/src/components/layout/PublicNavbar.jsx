import { Layout, Menu, Button, Avatar, Typography, Col, Row } from 'antd';
import { useTranslation } from 'react-i18next';
import { Link, Outlet, useLocation } from 'react-router-dom';
import { useState, useEffect } from 'react';
import { useSelector } from 'react-redux';
import { HomeOutlined, UserOutlined, DollarOutlined, FileTextOutlined, ContactsOutlined, MenuOutlined } from '@ant-design/icons';
import { URL_AVATAR } from '../constants';
import ThemeToggle from '../components/ui/ThemeToggle';
import LanguageToggle from '../components/ui/LanguageToggle';
import { getTheme } from '../../store/slices/uiSlice';
import styled from 'styled-components';
import '../styles/components/public/header-container.scss';
import { IoHomeOutline } from 'react-icons/io5';
import { FaUsersRectangle } from 'react-icons/fa6';
import { RiMoneyDollarCircleLine } from 'react-icons/ri';
import { MdOutlineContactPhone, MdOutlinePolicy } from 'react-icons/md';

const { Header, Content, Footer } = Layout;
const { Title, Text } = Typography;


const StyledMobileNav = styled.div`
    background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
    border-top: 1px solid rgba(255, 255, 255, 0.1);
    backdrop-filter: blur(10px);
    animation: slideDown 0.3s ease;

    .dark & {
        background: linear-gradient(135deg, #1e1b4b 0%, #3730a3 100%);
    }

    @keyframes slideDown {
        from {
            opacity: 0;
            transform: translateY(-20px);
        }
        to {
            opacity: 1;
            transform: translateY(0);
        }
    }

    .mobile-menu {
        background: transparent;
        border: none;
        padding: 16px;

        .ant-menu-item {
            color: rgba(255, 255, 255, 0.9) !important;
            border-radius: 12px;
            margin: 4px 0;
            transition: all 0.3s ease;

            &:hover {
                color: white !important;
                background: rgba(255, 255, 255, 0.1) !important;
                transform: translateX(8px);
            }

            &.ant-menu-item-selected {
                color: white !important;
                background: rgba(255, 255, 255, 0.2) !important;
            }
        }
    }
`;

export default function PublicLayout() {
    const { t } = useTranslation();
    const location = useLocation();
    const theme = useSelector(getTheme);
    const [collapsed, setCollapsed] = useState(false);

    // Theme management - Apply theme changes
    useEffect(() => {
        // Apply both Tailwind dark mode class and data-theme attribute
        if (theme === 'dark') {
            document.documentElement.classList.add('dark');
            document.documentElement.setAttribute('data-theme', 'dark');
        } else {
            document.documentElement.classList.remove('dark');
            document.documentElement.setAttribute('data-theme', 'light');
        }
    }, [theme]);

    const menuItems = [
        {
            key: '/',
            icon: <IoHomeOutline size={23} />,
            label: <Link className='text-lg font-bold' to="/">{t('nav.home')}</Link>,
        },
        {
            key: '/about-us',
            icon: <FaUsersRectangle size={23} />,
            label: <Link className='text-lg font-bold' to="/about-us">{t('nav.about')}</Link>,
        },
        {
            key: '/pricing',
            icon: <RiMoneyDollarCircleLine size={23} />,
            label: <Link className='text-lg font-bold' to="/pricing">{t('nav.pricing')}</Link>,
        },
        {
            key: '/policy',
            icon: <MdOutlinePolicy size={23} />,
            label: <Link className='text-lg font-bold' to="/policy">{t('nav.policy')}</Link>,
        },
        {
            key: '/contact',
            icon: <MdOutlineContactPhone size={23} />,
            label: <Link className='text-lg font-bold' to="/contact">{t('nav.contact')}</Link>,
        },
    ];

    return (
        <Layout className={`min-h-screen dark:bg-gray-900 bg-white`}>
            <Header className='header-container'>
                <Row className="header-content" align="middle">
                    {/* Logo and Brand - Col 3 */}
                    <Col span={6} lg={6} sm={12} className="logo-section">
                        <div className="flex items-center justify-center">
                            <Link to="/" className="logo-container">
                                <Avatar
                                    src={URL_AVATAR}
                                    size={65}
                                    className="border-4 border-white shadow-lg"
                                />
                            </Link>
                            <div className="text-2xl font-bold ml-4">
                                <p className="text-white mb-0">
                                    {import.meta.env.VITE_APP_NAME}
                                </p>
                            </div>
                        </div>
                    </Col>

                    {/* Desktop Navigation - Col 6 */}
                    <Col span={12} className="nav-section">
                        {/* <div className="flex justify-center"> */}
                        <Menu
                            mode="horizontal"
                            selectedKeys={[location.pathname]}
                            items={menuItems}
                            className="nav-menu"
                        />
                        {/* </div> */}
                    </Col>

                    {/* Right Side Controls - Col 3 */}
                    <Col span={6} lg={6} sm={12} className="controls-section">
                        <div className="flex items-center justify-center gap-4">
                            <LanguageToggle />
                            <ThemeToggle />
                            <Button
                                type="text"
                                icon={<MenuOutlined />}
                                onClick={() => setCollapsed(!collapsed)}
                                className="mobile-menu-btn"
                            />
                        </div>
                    </Col>
                </Row>
            </Header>

            {/* Mobile Navigation */}
            {collapsed && (
                <StyledMobileNav>
                    <Menu
                        mode="vertical"
                        selectedKeys={[location.pathname]}
                        items={menuItems}
                        className="mobile-menu"
                    />
                </StyledMobileNav>
            )}

            <Content className={`flex-1 dark:bg-gray-900 bg-gray-50`}>
                <Outlet />
            </Content>

            <Footer className={`text-center ${theme === 'dark' ? 'bg-gray-800 text-gray-300 border-gray-700' : 'bg-white text-gray-600 border-gray-200'} border-t`}>
                <div className="max-w-6xl mx-auto px-4">
                    <div className="grid grid-cols-1 md:grid-cols-3 gap-8 py-8">
                        {/* Company Info */}
                        <div className="text-center md:text-left">
                            <div className="flex items-center justify-center md:justify-start space-x-3 mb-4">
                                <Avatar src={URL_AVATAR} size={32} />
                                <Title level={5} className={`!mb-0 ${theme === 'dark' ? '!text-white' : '!text-gray-800'}`}>
                                    MiniStay
                                </Title>
                            </div>
                            <Text className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                {t('app.tagline')}
                            </Text>
                        </div>

                        {/* Quick Links */}
                        <div className="text-center">
                            <Title level={5} className={`!mb-4 ${theme === 'dark' ? '!text-white' : '!text-gray-800'}`}>
                                {t('nav.quickLinks')}
                            </Title>
                            <div className="space-y-2">
                                {menuItems.map(item => (
                                    <div key={item.key}>
                                        <Link
                                            to={item.key}
                                            className={`hover:text-blue-500 transition-colors ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}
                                        >
                                            {item.label.props.children}
                                        </Link>
                                    </div>
                                ))}
                            </div>
                        </div>

                        {/* Contact Info */}
                        <div className="text-center md:text-right">
                            <Title level={5} className={`!mb-4 ${theme === 'dark' ? '!text-white' : '!text-gray-800'}`}>
                                {t('nav.contact')}
                            </Title>
                            <div className={`space-y-2 ${theme === 'dark' ? 'text-gray-400' : 'text-gray-600'}`}>
                                <div>info@ministay.com</div>
                                <div>+84 123 456 789</div>
                                <div>Hà Nội, Việt Nam</div>
                            </div>
                        </div>
                    </div>

                    <div className={`border-t pt-6 ${theme === 'dark' ? 'border-gray-700' : 'border-gray-200'}`}>
                        <Text className={`${theme === 'dark' ? 'text-gray-400' : 'text-gray-500'}`}>
                            © {new Date().getFullYear()} MiniStay. {t('footer.allRightsReserved')}
                        </Text>
                    </div>
                </div>
            </Footer>
        </Layout>
    );
}