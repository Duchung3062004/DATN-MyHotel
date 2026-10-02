import { useState } from "react";
import { FaFacebookF, FaInstagram, FaTwitter, FaYoutube, FaTiktok, } from "react-icons/fa";
import { MdOutlineHotel, MdOutlineCalendarMonth, MdOutlineSupportAgent, MdOutlinePolicy, MdOutlinePrivacyTip, } from "react-icons/md";
import { Divider, Tooltip, Tag } from "antd";
import { Footer } from "antd/es/layout/layout";
import { APP_NAME, ROUTES, URL_AVATAR } from "@/constants";
import { Link } from "react-router-dom";
import { useTranslation } from "react-i18next";

const LINKS = {
    services: [
        { label: "Đặt phòng", icon: <MdOutlineCalendarMonth />, href: "/rooms" },
        // { label: "Khách sạn", icon: <MdOutlineHotel />, href: "/hotels" },
        { label: "Hỗ trợ", icon: <MdOutlineSupportAgent />, href: "/contact" },
    ],
    legal: [
        { label: "Điều khoản sử dụng", icon: <MdOutlinePolicy />, href: "#" },
        { label: "Chính sách bảo mật", icon: <MdOutlinePrivacyTip />, href: "#" },
    ],
};

const SOCIALS = [
    { icon: <FaFacebookF />, href: "https://www.facebook.com/", label: "Facebook", color: "#1877F2" },
    { icon: <FaInstagram />, href: "https://www.instagram.com/", label: "Instagram", color: "#E1306C" },
    { icon: <FaYoutube />, href: "https://www.youtube.com/", label: "YouTube", color: "#FF0000" },
    { icon: <FaTiktok />, href: "https://www.tiktok.com/", label: "TikTok", color: "#010101" },
];

const HOTELS = [
    { name: "Khách Sạn Sài Gòn", address: "123 Nguyễn Huệ, Q.1, TP.HCM", stars: 4 },
    { name: "Resort Đà Lạt", address: "456 Trần Hưng Đạo, TP. Đà Lạt", stars: 5 },
];

export default function PublicFooter() {
    const [hovered, setHovered] = useState(null);
    const { t } = useTranslation();

    const gold = "#C9A84C";
    const goldLight = "#E8C97A";

    return (
        <Footer className="w-full! transition-colors! duration-300! dark:bg-[#0F1117]! dark:text-gray-300! bg-[#1A1F2E]! text-gray-300!" >
            {/* Top accent bar */}
            <div
                className="h-[3px] w-full"
                style={{
                    background: `linear-gradient(90deg, transparent, ${gold}, ${goldLight}, ${gold}, transparent)`,
                }}
            />

            {/* Main content */}
            <div className="max-w-7xl mx-auto px-6 pt-14 pb-8">
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">

                    {/* Col 1 — Branding */}
                    <div className="lg:col-span-1 space-y-5">
                        <div className="flex items-center gap-3">
                            <Link to={ROUTES.HOME} className="flex items-center gap-2">
                                <img src={URL_AVATAR} alt="" className="h-10 w-10 rounded-lg object-cover" />
                                <span className="text-xl font-semibold text-white!">{APP_NAME}</span>
                            </Link>
                        </div>

                        <p className="text-sm text-gray-400 leading-relaxed">
                            {t('app.tagline')}
                        </p>

                        {/* Socials */}
                        <div className="flex items-center gap-2 pt-1">
                            {SOCIALS.map((s) => (
                                <Tooltip key={s.label} title={s.label} placement="top">
                                    <a
                                        href={s.href}
                                        target="_blank"
                                        className="w-8 h-8 rounded-full flex items-center justify-center text-sm transition-all duration-200"
                                        style={{
                                            background:
                                                hovered === s.label ? s.color : "rgba(255,255,255,0.07)",
                                            color: hovered === s.label ? "#fff" : "#9ca3af",
                                            border: `1px solid ${hovered === s.label ? s.color : "rgba(255,255,255,0.1)"
                                                }`,
                                        }}
                                        onMouseEnter={() => setHovered(s.label)}
                                        onMouseLeave={() => setHovered(null)}
                                    >
                                        {s.icon}
                                    </a>
                                </Tooltip>
                            ))}
                        </div>
                    </div>

                    {/* Col 3 — Services */}
                    <div className="space-y-5">
                        <h4
                            className="text-xs font-semibold uppercase tracking-[0.15em]"
                            style={{ color: gold }}
                        >
                            Dịch vụ
                        </h4>
                        <ul className="space-y-3">
                            {LINKS.services.map((link) => (
                                <li key={link.label}>
                                    <a
                                        href={link.href}
                                        className="flex items-center gap-2.5 text-sm text-gray-400 group transition-all duration-200"
                                        onMouseEnter={() => setHovered(link.label)}
                                        onMouseLeave={() => setHovered(null)}
                                    >
                                        <span
                                            className="transition-colors duration-200"
                                            style={{ color: hovered === link.label ? gold : "#6b7280" }}
                                        >
                                            {link.icon}
                                        </span>
                                        <span
                                            className="transition-colors duration-200 border-b border-transparent"
                                            style={{
                                                color: hovered === link.label ? "#fff" : undefined,
                                                borderBottomColor: hovered === link.label ? gold : "transparent",
                                            }}
                                        >
                                            {link.label}
                                        </span>
                                    </a>
                                </li>
                            ))}
                        </ul>

                        <div className="pt-2 space-y-3">
                            <h4
                                className="text-xs font-semibold uppercase tracking-[0.15em]"
                                style={{ color: gold }}
                            >
                                Pháp lý
                            </h4>
                            <ul className="space-y-3">
                                {LINKS.legal.map((link) => (
                                    <li key={link.label}>
                                        <a
                                            href={link.href}
                                            className="flex items-center gap-2.5 text-sm text-gray-400"
                                            onMouseEnter={() => setHovered(link.label)}
                                            onMouseLeave={() => setHovered(null)}
                                        >
                                            <span
                                                style={{ color: hovered === link.label ? gold : "#6b7280" }}
                                                className="transition-colors duration-200"
                                            >
                                                {link.icon}
                                            </span>
                                            <span
                                                style={{ color: hovered === link.label ? "#fff" : undefined }}
                                                className="transition-colors duration-200"
                                            >
                                                {link.label}
                                            </span>
                                        </a>
                                    </li>
                                ))}
                            </ul>
                        </div>
                    </div>

                    {/* Col 4 — About / Stats */}
                    <div className="space-y-5">
                        <h4
                            className="text-xs font-semibold uppercase tracking-[0.15em]"
                            style={{ color: gold }}
                        >
                            Về chúng tôi
                        </h4>

                        {/* Stats cards */}
                        <div className="grid grid-cols-2 gap-2">
                            {[
                                { label: "Khách sạn", value: "2+" },
                                { label: "Phòng", value: "50+" },
                                { label: "Khách hàng", value: "1K+" },
                                { label: "Đánh giá ★", value: "4.8" },
                            ].map((stat) => (
                                <div
                                    key={stat.label}
                                    className="rounded-lg p-3 text-center"
                                    style={{
                                        background: "rgba(255,255,255,0.04)",
                                        border: "1px solid rgba(255,255,255,0.07)",
                                    }}
                                >
                                    <p className="text-white font-bold text-lg" style={{ lineHeight: 1.2 }}>
                                        {stat.value}
                                    </p>
                                    <p className="text-xs text-gray-500 mt-0.5">{stat.label}</p>
                                </div>
                            ))}
                        </div>


                    </div>

                    <div className="space-y-5">
                        {/* Version / Tech badge */}
                        <div className="pt-2 space-y-2">
                            <p className="text-xs text-gray-500">Công nghệ sử dụng</p>
                            <div className="flex flex-wrap gap-1.5">
                                {["React", "Node.js", "MySQL", "Sequelize"].map((tech) => (
                                    <Tag
                                        key={tech}
                                        style={{
                                            background: "rgba(201,168,76,0.1)",
                                            border: "1px solid rgba(201,168,76,0.3)",
                                            color: goldLight,
                                            fontSize: 11,
                                            borderRadius: 4,
                                            padding: "0 6px",
                                        }}
                                    >
                                        {tech}
                                    </Tag>
                                ))}
                            </div>
                        </div>

                        <div
                            className="rounded-lg p-3 text-xs text-gray-400 leading-relaxed"
                            style={{
                                background: "rgba(255,255,255,0.03)",
                                border: "1px solid rgba(255,255,255,0.06)",
                            }}
                        >
                            Đồ án tốt nghiệp — Hệ thống đặt phòng và quản lý khách sạn trực tuyến. Xây dựng bởi sinh viên CNTT.
                        </div>
                    </div>
                </div>

                {/* Divider */}
                <Divider
                    style={{
                        borderColor: "rgba(255,255,255,0.08)",
                        margin: "2.5rem 0 1.5rem",
                    }}
                />

                {/* Bottom bar */}
                <div className="flex flex-col sm:flex-row items-center justify-between gap-3 text-xs text-gray-500">
                    <p>
                        © {new Date().getFullYear()}{" "}
                        <span style={{ color: goldLight }}>{APP_NAME}</span>. Đồ án tốt nghiệp — All rights reserved.
                    </p>
                    <div className="flex items-center gap-4">
                        <span
                            className="flex items-center gap-1.5"
                            style={{ color: "rgba(255,255,255,0.25)" }}
                        >
                            <span
                                className="inline-block w-1.5 h-1.5 rounded-full"
                                style={{ background: "#22c55e" }}
                            />
                            Hệ thống đang hoạt động
                        </span>
                        <span style={{ color: "rgba(255,255,255,0.15)" }}>v1.0.0</span>
                    </div>
                </div>
            </div>
        </Footer>
    );
}