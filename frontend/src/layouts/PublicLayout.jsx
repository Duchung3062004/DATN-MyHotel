import { Avatar, Button, Col, Layout, Menu, Row } from "antd"
import ThemeToggle from "../components/ui/ThemeToggle";
import LanguageToggle from "../components/ui/LanguageToggle";
import { useTranslation } from "react-i18next";
import { Link, Outlet, useNavigate } from "react-router-dom";
import { APP_NAME, ROUTES, URL_AVATAR } from "../constants";
import { useEffect, useState } from "react";
import BtnTemplateBlue from "../components/button/BtnTemplateBlue";
import PublicFooter from "@/components/layout/Footer";

const { Header, Content, Footer } = Layout;

export default function PublicLayout() {
    const { t } = useTranslation()
    const [activeSection, setActiveSection] = useState(location.pathname === '/' ? '/' : '');
    const navigate = useNavigate()

    // Function to handle smooth scrolling to sections
    const scrollToSection = (sectionId) => {
        const element = document.getElementById(sectionId);
        if (element) {
            const headerHeight = 100;
            const elementPosition = element.offsetTop - headerHeight;

            window.scrollTo({
                top: elementPosition,
                behavior: 'smooth'
            });
        }
    }

    // Handle hash navigation on page load
    useEffect(() => {
        const handleHashNavigation = () => {
            const hash = window.location.hash.substring(1); // Remove # from hash
            if (hash && ['room', 'service', 'contact'].includes(hash)) {
                // Small delay to ensure DOM is ready
                setTimeout(() => {
                    scrollToSection(hash);
                    setActiveSection(hash);
                }, 100);
            }
        };

        // Handle hash on initial load
        handleHashNavigation();

        // Handle hash changes (back/forward buttons)
        window.addEventListener('hashchange', handleHashNavigation);

        return () => window.removeEventListener('hashchange', handleHashNavigation);
    }, []);

    useEffect(() => {
        const handleScroll = () => {
            const sections = ['/', 'room', 'service', 'contact'];
            const headerHeight = 100;
            const scrollTop = window.pageYOffset || document.documentElement.scrollTop;

            // If we're at the very top of the page, set home as active
            if (scrollTop < 100) {
                setActiveSection('/');
                // Update URL hash for home section
                if (window.location.hash !== '') {
                    window.history.replaceState(null, null, window.location.pathname);
                }
                return;
            }

            let current = '';
            sections.forEach(section => {
                const element = document.getElementById(section);
                if (element) {
                    const rect = element.getBoundingClientRect();
                    if (rect.top <= headerHeight + 50 && rect.bottom >= headerHeight) {
                        current = section;
                    }
                }
            });

            if (current && current !== activeSection) {
                setActiveSection(current);
                // Update URL hash when scrolling to a section
                if (current !== '/') {
                    window.history.replaceState(null, null, `#${current}`);
                }
            }
        };

        window.addEventListener('scroll', handleScroll);
        return () => window.removeEventListener('scroll', handleScroll);
    }, [activeSection]);

    const getSelectedKeys = () => {
        if (location.pathname === '/' && activeSection) {
            return [activeSection];
        }
        return [location.pathname];
    }

    const menuItems = [
        {
            key: '/',
            label: <Link to="/"><span>{t('nav.home')}</span></Link>,
        },
        // {
        //     key: '/hotels',
        //     label: <Link to={ROUTES.HOTELS}><span>{t('nav.hotels')}</span></Link>,
        // },
        {
            key: 'room',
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

    return (
        <Layout className="min-h-screen! bg-[#c9e8ffbd]! dark:bg-[#020d15f2]!">
            <Header className='header-container'>
                <Row className="header-content" align="middle">
                    {/* Logo */}
                    <Col span={6} lg={6} sm={12} className="logo-section d-flex align-items-center justify-content-center">
                        <div className="flex items-center justify-center">
                            <Link to="/" className="flex items-center justify-center">
                                <div className="logo-container relative">
                                    <Avatar src={URL_AVATAR} size={65} className="border-4 border-white shadow-lg" />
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
                    <Col span={6} lg={6} sm={12} className="">
                        <div className="flex items-center justify-center gap-4">
                            <LanguageToggle />
                            <ThemeToggle />
                            <BtnTemplateBlue
                                text={t('auth.login')}
                                onClick={() => navigate(ROUTES.LOGIN)}
                                size={1}
                            />
                        </div>
                    </Col>
                </Row>
            </Header>

            <Content className={`flex-1`}>
                <Outlet />
            </Content>


            {/* <Footer className={`text-center bg-gray-800 text-gray-300 dark:bg-white dark:text-gray-600 border-t`}>
                © {new Date().getFullYear()} {APP_NAME}
            </Footer> */}

            <PublicFooter />
        </Layout>
    )
}