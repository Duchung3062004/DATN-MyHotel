import React, { useState, useEffect, useMemo } from 'react';
import { useTranslation } from 'react-i18next';
import { useDispatch, useSelector } from 'react-redux';
import { Button, Dropdown } from 'antd';
import { GlobalOutlined, DownOutlined } from '@ant-design/icons';
import styled from 'styled-components';
import { setLocale, getTheme, getLocale } from '../../store/slices/uiSlice';

const sizeScaleMap = {
    1: 0.75,
    2: 0.88,
    3: 1,
    4: 1.15
};

const normalizeSize = (size) => {
    if (!Number.isFinite(size)) return 3;
    return Math.min(4, Math.max(1, Math.round(size)));
};

const LanguageToggle = ({ size = 3 }) => {
    const { i18n } = useTranslation();
    const dispatch = useDispatch();
    const theme = useSelector(getTheme);
    const locale = useSelector(getLocale);
    const [isOpen, setIsOpen] = useState(false);
    const normalizedSize = normalizeSize(size);
    const scale = sizeScaleMap[normalizedSize];
    const uiSize = useMemo(() => ({
        buttonWidth: `${170 * scale}px`,
        buttonHeight: `${40 * scale}px`,
        flagWidth: `${24 * scale}px`,
        flagHeight: `${16 * scale}px`,
        flagFontSize: `${10 * scale}px`,
        textFontSize: `${14 * scale}px`,
        downIconSize: `${12 * scale}px`,
        iconGap: `${8 * scale}px`,
        itemPadding: `${8 * scale}px`,
        itemRadius: `${8 * scale}px`
    }), [scale]);

    // Sync i18n with Redux state on component mount
    useEffect(() => {
        if (locale && i18n.language !== locale) {
            i18n.changeLanguage(locale);
        }
    }, [locale, i18n]);

    const changeLanguage = (lng) => {
        i18n.changeLanguage(lng);
        dispatch(setLocale(lng));
        setIsOpen(false);
    };

    const languageMenu = {
        items: [
            {
                key: 'vi',
                label: (
                    <div className="flex items-center hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors" style={{ gap: uiSize.iconGap, padding: uiSize.itemPadding, borderRadius: uiSize.itemRadius }}>
                        <div className="bg-red-500 rounded-sm flex items-center justify-center" style={{ width: uiSize.flagWidth, height: uiSize.flagHeight }}>
                            <span className="text-white font-bold" style={{ fontSize: uiSize.flagFontSize }}>VN</span>
                        </div>
                        <span className="font-medium" style={{ fontSize: uiSize.textFontSize }}>Tiếng Việt</span>
                    </div>
                ),
                onClick: () => changeLanguage('vi'),
            },
            {
                key: 'en',
                label: (
                    <div className="flex items-center hover:bg-blue-50 dark:hover:bg-gray-700 transition-colors" style={{ gap: uiSize.iconGap, padding: uiSize.itemPadding, borderRadius: uiSize.itemRadius }}>
                        <div className="bg-blue-500 rounded-sm flex items-center justify-center" style={{ width: uiSize.flagWidth, height: uiSize.flagHeight }}>
                            <span className="text-white font-bold" style={{ fontSize: uiSize.flagFontSize }}>EN</span>
                        </div>
                        <span className="font-medium" style={{ fontSize: uiSize.textFontSize }}>English</span>
                    </div>
                ),
                onClick: () => changeLanguage('en'),
            },
        ],
    };

    const getCurrentLanguage = () => {
        return locale === 'vi' ? (<div className="flex items-center hover:text-white text-white rounded-lg transition-colors" style={{ gap: uiSize.iconGap, padding: uiSize.itemPadding }}>
            <div className="bg-red-500 rounded-sm flex items-center justify-center" style={{ width: uiSize.flagWidth, height: uiSize.flagHeight }}>
                <span className="text-white font-bold" style={{ fontSize: uiSize.flagFontSize }}>VN</span>
            </div>
            <span className="font-medium" style={{ fontSize: uiSize.textFontSize }}>Tiếng Việt</span>
        </div>) : (<div className="flex items-center hover:text-white text-white rounded-lg transition-colors" style={{ gap: uiSize.iconGap, padding: uiSize.itemPadding }}>
            <div className="bg-blue-500 rounded-sm flex items-center justify-center" style={{ width: uiSize.flagWidth, height: uiSize.flagHeight }}>
                <span className="text-white font-bold" style={{ fontSize: uiSize.flagFontSize }}>EN</span>
            </div>
            <span className="font-medium" style={{ fontSize: uiSize.textFontSize }}>English</span>
        </div>);
    };

    return (
        <StyledWrapper $buttonWidth={uiSize.buttonWidth} $buttonHeight={uiSize.buttonHeight}>
            <Dropdown
                menu={languageMenu}
                placement="bottomRight"
                trigger={['click']}
                open={isOpen}
                onOpenChange={setIsOpen}
                className='hover:bg-[#667eea]!'
                overlayClassName={`language-dropdown ${theme === 'dark' ? 'dark' : ''}`}

            >
                <Button
                    type="text"
                    className={`language-btn ${theme === 'dark' ? 'dark' : ''}`}
                    icon={
                        <div className="flex items-center space-x-2">
                            <span className="text-lg">{getCurrentLanguage()}</span>
                            <DownOutlined className={`transition-transform duration-200 ${isOpen ? 'rotate-180' : ''}`} style={{ fontSize: uiSize.downIconSize }} />
                        </div>
                    }
                />
            </Dropdown>
        </StyledWrapper>
    );
};

const StyledWrapper = styled.div`
    .language-btn {
        background: linear-gradient(135deg, #667eea 0%, #764ba2 100%);
        border: none;
        color: white;
        width: ${({ $buttonWidth }) => $buttonWidth};
        height: ${({ $buttonHeight }) => $buttonHeight};
        border-radius: 25px;
        transition: all 0.3s ease;
        box-shadow: 0 4px 15px rgba(102, 126, 234, 0.3);
    }

    .language-btn:active {
        transform: translateY(0);
    }

    .dark .language-btn {
        background: linear-gradient(135deg, #4c1d95 0%, #7c3aed 100%);
        box-shadow: 0 4px 15px rgba(124, 58, 237, 0.3);
    }

    .language-dropdown {
        .ant-dropdown-menu {
            border-radius: 16px;
            box-shadow: 0 10px 40px rgba(0, 0, 0, 0.1);
            border: 1px solid rgba(255, 255, 255, 0.2);
            backdrop-filter: blur(10px);
            background: rgba(255, 255, 255, 0.95);
        }

        &.dark{
            .ant-dropdown-menu {
            background: rgba(31, 41, 55, 0.95);
            border-color: rgba(75, 85, 99, 0.3);
        }
        } 
            
    }
`;

export default LanguageToggle;
