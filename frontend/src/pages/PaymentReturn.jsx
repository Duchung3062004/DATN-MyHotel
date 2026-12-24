// frontend/src/pages/PaymentReturn.jsx
import { useEffect, useRef, useState } from 'react';
import { useSelector } from 'react-redux';
import { selectRole } from '@/store/slices/authSlice';
import { Link, useSearchParams } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
// eslint-disable-next-line no-unused-vars
import { motion, AnimatePresence } from 'framer-motion';
import { Divider, Skeleton, Tag, Tooltip } from 'antd';
import { FiCheckCircle, FiXCircle, FiCopy, FiHome, FiRefreshCw, FiList, FiCreditCard, FiCalendar, FiUser, FiMapPin, FiPhone, FiMail, FiTag, FiHash, FiDollarSign, FiClock, FiInfo, } from 'react-icons/fi';
import { RiVipCrownLine } from 'react-icons/ri';
import { useGetDetailBooking } from './payment/hooks';
import { BiBed } from 'react-icons/bi';

/* ─────────────────────────────────── constants ─── */

/* ─────────────────────────────────── helpers ─── */
const fmtVND = (v) =>
    v ? new Intl.NumberFormat('vi-VN', { style: 'currency', currency: 'VND' }).format(v) : '--';

const fmtDate = (d, lang) => {
    if (!d) return '--';
    const dt = new Date(d);
    if (isNaN(dt)) return '--';
    return new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-US', { dateStyle: 'medium' }).format(dt);
};

const fmtDateTime = (d, lang) => {
    if (!d) return '--';
    const dt = new Date(d);
    if (isNaN(dt)) return '--';
    return new Intl.DateTimeFormat(lang === 'vi' ? 'vi-VN' : 'en-US', {
        dateStyle: 'medium', timeStyle: 'short',
    }).format(dt);
};

/* ─────────────────────────────── micro components ─── */
const CopyButton = ({ text }) => {
    const { t } = useTranslation();
    const [copied, setCopied] = useState(false);
    const copy = () => {
        navigator.clipboard.writeText(text || '');
        setCopied(true);
        setTimeout(() => setCopied(false), 1800);
    };
    return (
        <Tooltip title={copied ? `✓ ${t('payment.copied')}` : t('payment.copy')}>
            <button
                onClick={copy}
                className="ml-1.5 inline-flex items-center gap-1 text-xs text-slate-400 hover:text-amber-500 transition-colors"
            >
                <FiCopy size={12} />
            </button>
        </Tooltip>
    );
};

const Row = ({ icon: Icon, label, value, mono, copy }) => (
    <div className="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800 last:border-0">
        <div className="flex items-center gap-2 min-w-0 shrink-0">
            {Icon && <Icon size={13} className="text-amber-500 shrink-0" />}
            <span className="text-xs text-slate-500 dark:text-slate-400 whitespace-nowrap">{label}</span>
        </div>
        <div className="flex items-center gap-1 text-right min-w-0">
            <span className={`text-xs font-semibold text-slate-800 dark:text-slate-100 break-all ${mono ? 'font-mono' : ''}`}>
                {value || '--'}
            </span>
            {copy && value && <CopyButton text={value} />}
        </div>
    </div>
);

const StatusPill = ({ value }) => {
    if (!value) return <span className="text-xs text-slate-400">--</span>;
    const up = String(value).toUpperCase();
    let cls = 'bg-slate-100 text-slate-600 dark:bg-slate-800 dark:text-slate-300';
    if (['PAID', 'SUCCESS', 'CONFIRMED', 'COMPLETED'].includes(up))
        cls = 'bg-emerald-50 text-emerald-700 border border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-800';
    else if (['PENDING', 'PROCESSING', 'RESERVED'].includes(up))
        cls = 'bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-800';
    else
        cls = 'bg-rose-50 text-rose-700 border border-rose-200 dark:bg-rose-900/30 dark:text-rose-300 dark:border-rose-800';
    return (
        <span className={`inline-flex items-center rounded-full px-2.5 py-0.5 text-xs font-semibold ${cls}`}>
            {value}
        </span>
    );
};

const Card = ({ title, icon: Icon, children, delay = 0, accent = false }) => (
    <motion.section
        initial={{ opacity: 0, y: 18 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay, duration: 0.45, ease: [0.22, 1, 0.36, 1] }}
        className={`rounded-2xl border bg-white dark:bg-slate-900 shadow-sm overflow-hidden
      ${accent
                ? 'border-amber-200 dark:border-amber-800/50'
                : 'border-slate-200 dark:border-slate-800'}`}
    >
        <div className={`flex items-center gap-2 px-4 py-3 border-b
      ${accent
                ? 'bg-amber-50 dark:bg-amber-900/20 border-amber-100 dark:border-amber-800/50'
                : 'bg-slate-50 dark:bg-slate-800/50 border-slate-100 dark:border-slate-800'}`}
        >
            {Icon && <Icon size={14} className={accent ? 'text-amber-600' : 'text-slate-400'} />}
            <h3 className={`text-xs font-semibold tracking-wide uppercase
        ${accent ? 'text-amber-700 dark:text-amber-300' : 'text-slate-600 dark:text-slate-300'}`}>
                {title}
            </h3>
        </div>
        <div className="px-4 py-1">{children}</div>
    </motion.section>
);

/* ─────────────────────────────────── receipt bg ─── */
const ReceiptLines = () => (
    <svg className="absolute inset-0 w-full h-full opacity-[0.03] pointer-events-none" aria-hidden>
        <defs>
            <pattern id="grid" x="0" y="0" width="40" height="40" patternUnits="userSpaceOnUse">
                <path d="M 40 0 L 0 0 0 40" fill="none" stroke="currentColor" strokeWidth="0.5" />
            </pattern>
        </defs>
        <rect width="100%" height="100%" fill="url(#grid)" />
    </svg>
);

/* ─────────────────────────────────── main ─── */
export default function PaymentReturn() {
    const { t, i18n } = useTranslation();
    const [searchParams] = useSearchParams();
    const lang = i18n.language?.startsWith('en') ? 'en' : 'vi';
    const role = useSelector(selectRole)?.toLowerCase();
    const bookingPath = role === 'staff' ? '/staff/bookings' : role === 'admin' ? '/admin/booking' : '/my-bookings';
    const bookingId = searchParams.get('bookingId');
    const txnRef = searchParams.get('txnRef');
    const bookingQuery = useGetDetailBooking(bookingId);
    const booking = bookingQuery.data?.data;
    const transaction = txnRef && booking?.paymentSummary?.payments?.find(
        item => item.method === 'VNPAY' && item.type === 'CHARGE' && item.transactionRef === txnRef
    );
    const info = {
        txnRef, amount: transaction?.amount,
        orderInfo: searchParams.get('orderInfo'),
        responseCode: searchParams.get('responseCode'),
        message: searchParams.get('message'),
    };
    const isSuccess = transaction?.status === 'SUCCESS' && searchParams.get('status') === 'success';
    const vnpCodeMessage = info.responseCode && info.responseCode !== '00'
        ? t(`payment.vnpCodes.${info.responseCode}`, { defaultValue: '' })
        : '';
    const errorMsg = vnpCodeMessage || info.message || t('payment.failed');

    /* ── confetti-lite for success ── */
    const canvasRef = useRef(null);
    useEffect(() => {
        if (!isSuccess || !canvasRef.current) return;
        const canvas = canvasRef.current;
        const ctx = canvas.getContext('2d');
        canvas.width = canvas.offsetWidth;
        canvas.height = canvas.offsetHeight;
        const particles = Array.from({ length: 60 }, () => ({
            x: Math.random() * canvas.width,
            y: Math.random() * -canvas.height,
            r: Math.random() * 5 + 2,
            color: ['#F59E0B', '#10B981', '#3B82F6', '#F97316', '#8B5CF6'][Math.floor(Math.random() * 5)],
            speed: Math.random() * 2 + 1,
            spin: Math.random() * 0.2 - 0.1,
            angle: 0,
        }));
        let frame;
        let alive = true;
        const draw = () => {
            if (!alive) return;
            ctx.clearRect(0, 0, canvas.width, canvas.height);
            particles.forEach((p) => {
                ctx.save();
                ctx.translate(p.x, p.y);
                ctx.rotate(p.angle);
                ctx.fillStyle = p.color;
                ctx.fillRect(-p.r / 2, -p.r / 2, p.r, p.r * 2.5);
                ctx.restore();
                p.y += p.speed;
                p.angle += p.spin;
                if (p.y > canvas.height) p.y = -20;
            });
            frame = requestAnimationFrame(draw);
        };
        draw();
        const timeoutId = setTimeout(() => { alive = false; cancelAnimationFrame(frame); ctx.clearRect(0, 0, canvas.width, canvas.height); }, 3500);
        return () => { alive = false; cancelAnimationFrame(frame); clearTimeout(timeoutId); };
    }, [isSuccess]);

    if (bookingQuery.isLoading) return <Skeleton active />;

    return (
        <div className="relative min-h-screen bg-slate-50 dark:bg-slate-950 overflow-hidden">
            <ReceiptLines />

            {/* top accent bar */}
            <div className={`absolute top-0 left-0 right-0 h-1 ${isSuccess ? 'bg-linear-to-r from-amber-400 via-emerald-400 to-sky-400' : 'bg-linear-to-r from-rose-400 via-orange-400 to-rose-500'}`} />

            {/* confetti canvas */}
            {isSuccess && (
                <canvas
                    ref={canvasRef}
                    className="absolute inset-0 w-full h-full pointer-events-none z-10"
                    style={{ opacity: 0.7 }}
                />
            )}

            <div className="relative z-20 max-w-4xl mx-auto px-4 py-10 pb-20">

                {/* ── HERO ── */}
                <motion.div
                    initial={{ opacity: 0, scale: 0.94, y: -16 }}
                    animate={{ opacity: 1, scale: 1, y: 0 }}
                    transition={{ duration: 0.55, ease: [0.22, 1, 0.36, 1] }}
                    className={`relative rounded-3xl overflow-hidden mb-6 shadow-xl
            ${isSuccess
                            ? 'bg-linear-to-br from-emerald-600 via-emerald-500 to-teal-500'
                            : 'bg-linear-to-br from-rose-600 via-rose-500 to-orange-500'}`}
                >
                    {/* decorative circle */}
                    <div className="absolute -right-12 -top-12 w-48 h-48 rounded-full bg-white/10 blur-2xl" />
                    <div className="absolute -left-8 -bottom-8 w-36 h-36 rounded-full bg-black/10 blur-2xl" />

                    <div className="relative px-6 py-8 md:px-10 md:py-10 flex flex-col md:flex-row md:items-center gap-6">
                        {/* icon */}
                        <motion.div
                            initial={{ scale: 0, rotate: -30 }}
                            animate={{ scale: 1, rotate: 0 }}
                            transition={{ delay: 0.2, type: 'spring', stiffness: 220, damping: 14 }}
                            className="w-20 h-20 rounded-2xl bg-white/20 backdrop-blur flex items-center justify-center shrink-0 shadow-inner"
                        >
                            {isSuccess
                                ? <FiCheckCircle size={40} className="text-white" strokeWidth={1.8} />
                                : <FiXCircle size={40} className="text-white" strokeWidth={1.8} />}
                        </motion.div>

                        {/* text */}
                        <div className="flex-1">
                            <motion.p
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.25 }}
                                className="text-white/70 text-sm font-medium uppercase tracking-widest mb-1"
                            >
                                {t('payment.paymentBy')} VNPAY
                            </motion.p>
                            <motion.h1
                                initial={{ opacity: 0, x: -10 }}
                                animate={{ opacity: 1, x: 0 }}
                                transition={{ delay: 0.3 }}
                                className="text-white text-3xl md:text-4xl font-bold tracking-tight mb-2"
                                style={{ fontFamily: '"Playfair Display", "Georgia", serif' }}
                            >
                                {isSuccess ? t('payment.success') : t('payment.failed')}
                            </motion.h1>
                            <motion.p
                                initial={{ opacity: 0 }}
                                animate={{ opacity: 1 }}
                                transition={{ delay: 0.4 }}
                                className="text-white/80 text-sm leading-relaxed max-w-lg"
                            >
                                {isSuccess ? t('payment.subSuccess') : t('payment.subFailed')}
                            </motion.p>
                        </div>

                        {/* amount pill */}
                        {info.amount && (
                            <motion.div
                                initial={{ opacity: 0, scale: 0.8 }}
                                animate={{ opacity: 1, scale: 1 }}
                                transition={{ delay: 0.5 }}
                                className="shrink-0 bg-white/20 backdrop-blur-sm rounded-2xl px-5 py-4 text-center border border-white/30"
                            >
                                <p className="text-white/70 text-xs uppercase tracking-wider mb-1">{t('payment.amount')}</p>
                                <p className="text-white text-xl md:text-2xl font-bold tracking-tight">
                                    {fmtVND(info.amount)}
                                </p>
                            </motion.div>
                        )}
                    </div>
                </motion.div>

                {/* ── ERROR BANNER ── */}
                <AnimatePresence>
                    {!isSuccess && (
                        <motion.div
                            initial={{ opacity: 0, y: -8 }}
                            animate={{ opacity: 1, y: 0 }}
                            exit={{ opacity: 0 }}
                            transition={{ delay: 0.3 }}
                            className="flex items-start gap-3 rounded-2xl border border-rose-200 dark:border-rose-800/50 bg-rose-50 dark:bg-rose-900/20 px-4 py-3.5 mb-6 shadow-sm"
                        >
                            <FiInfo size={16} className="text-rose-500 shrink-0 mt-0.5" />
                            <p className="text-sm text-rose-700 dark:text-rose-300">{errorMsg}</p>
                        </motion.div>
                    )}
                </AnimatePresence>

                {/* ── KEY METRICS ── */}
                <motion.div
                    initial={{ opacity: 0, y: 14 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.35, duration: 0.45 }}
                    className="grid grid-cols-2 md:grid-cols-4 gap-3 mb-6"
                >
                    {[
                        { icon: FiHash, label: t('payment.bookingId'), val: bookingId, mono: true, copy: true },
                        { icon: FiCreditCard, label: t('payment.txnCode'), val: info.txnRef, mono: true, copy: true },
                        { icon: FiDollarSign, label: t('payment.amount'), val: fmtVND(info.amount), accent: true },
                        { icon: FiCheckCircle, label: t('payment.result'), val: isSuccess ? t('payment.success') : t('payment.failed'), status: isSuccess },
                        // eslint-disable-next-line no-unused-vars
                    ].map(({ icon: Icon, label, val, mono, copy, accent, status }, i) => (
                        <motion.div
                            key={label}
                            initial={{ opacity: 0, y: 10 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: 0.38 + i * 0.06 }}
                            className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-3.5 shadow-sm"
                        >
                            <div className="flex items-center gap-1.5 mb-2">
                                <Icon size={12} className="text-slate-400" />
                                <span className="text-[10px] uppercase tracking-widest text-slate-400">{label}</span>
                            </div>
                            <div className="flex items-center gap-1 min-w-0">
                                <p className={`text-xs font-bold break-all truncate
                  ${accent ? 'text-amber-600 dark:text-amber-400 text-sm' : ''}
                  ${status !== undefined ? (status ? 'text-emerald-600 dark:text-emerald-400' : 'text-rose-600 dark:text-rose-400') : 'text-slate-800 dark:text-slate-100'}
                  ${mono ? 'font-mono text-[11px]' : ''}`}
                                >
                                    {val || '--'}
                                </p>
                                {copy && val && <CopyButton text={val} />}
                            </div>
                        </motion.div>
                    ))}
                </motion.div>

                {/* ── MAIN GRID ── */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">

                    {/* Transaction */}
                    <Card title={t('payment.txnInfo')} icon={FiCreditCard} delay={0.42} accent>
                        <Row icon={FiHash} label={t('payment.txnCode')} value={info.txnRef} mono copy />
                        <Row icon={FiHash} label={t('payment.bookingId')} value={bookingId} mono copy />
                        <Row icon={FiDollarSign} label={t('payment.amount')} value={fmtVND(info.amount)} />
                        <Row icon={FiInfo} label={t('payment.orderInfo')} value={info.orderInfo} />
                        <Row icon={FiTag} label={t('payment.responseCode')} value={info.responseCode} mono />
                    </Card>

                    {/* Booking */}
                    <Card title={t('payment.bookingInfo')} icon={FiCalendar} delay={0.46}>
                        {!bookingId && <p className="py-3 text-xs text-slate-400">{t('payment.noBooking')}</p>}
                        {bookingId && bookingQuery.isLoading && (
                            <div className="py-3 space-y-2">
                                <Skeleton active paragraph={{ rows: 4 }} title={false} />
                            </div>
                        )}
                        {bookingId && bookingQuery.isError && (
                            <p className="py-3 text-xs text-rose-500">{t('payment.loadError')}</p>
                        )}
                        {booking && (
                            <>
                                <div className="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800">
                                    <div className="flex items-center gap-2">
                                        <FiTag size={13} className="text-amber-500" />
                                        <span className="text-xs text-slate-500">{t('payment.bookingStatus')}</span>
                                    </div>
                                    <StatusPill value={booking.status} type="booking" />
                                </div>
                                <div className="flex items-start justify-between gap-3 py-2.5 border-b border-slate-100 dark:border-slate-800">
                                    <div className="flex items-center gap-2">
                                        <FiCreditCard size={13} className="text-amber-500" />
                                        <span className="text-xs text-slate-500">{t('payment.paymentStatus')}</span>
                                    </div>
                                    <StatusPill value={booking.paymentStatus} type="payment" />
                                </div>
                                <Row icon={FiClock} label={t('payment.bookedAt')} value={fmtDateTime(booking.createdAt, lang)} />
                                <Row icon={FiCalendar} label={t('payment.checkin')} value={fmtDate(booking.checkinDate, lang)} />
                                <Row icon={FiCalendar} label={t('payment.checkout')} value={fmtDate(booking.checkoutDate, lang)} />
                            </>
                        )}
                    </Card>

                    {/* Room */}
                    {booking && (
                        <Card title={t('payment.roomInfo')} icon={BiBed} delay={0.50}>
                            <Row icon={FiHash} label={t('payment.room')} value={booking.room?.number} />
                            <Row icon={BiBed} label={t('payment.roomType')} value={booking.room?.type?.name} />
                            <Row icon={RiVipCrownLine} label={t('payment.hotel')} value={booking.room?.hotel?.name} />
                        </Card>
                    )}

                    {/* Guest */}
                    {booking && (
                        <Card title={t('payment.guestInfo')} icon={FiUser} delay={0.54}>
                            <Row icon={FiUser} label={t('payment.guest')} value={booking.customer?.fullName} />
                            <Row icon={FiMail} label={t('payment.email')} value={booking.customer?.email} copy />
                            <Row icon={FiPhone} label={t('payment.phone')} value={booking.customer?.phone} />
                        </Card>
                    )}

                    {/* Hotel */}
                    {booking && (
                        <Card title={t('payment.hotelInfo')} icon={FiMapPin} delay={0.58}>
                            <Row icon={RiVipCrownLine} label={t('payment.hotel')} value={booking.room?.hotel?.name} />
                            <Row icon={FiMapPin} label={t('payment.address')} value={booking.room?.hotel?.address} />
                            <Row icon={FiPhone} label={t('payment.phone')} value={booking.room?.hotel?.phone} />
                            <Row icon={FiMail} label={t('payment.email')} value={booking.room?.hotel?.email} />
                        </Card>
                    )}

                    {/* Voucher */}
                    {booking && (
                        <Card title={t('payment.voucherInfo')} icon={FiTag} delay={0.62}>
                            {booking.voucher ? (
                                <>
                                    <Row icon={FiTag} label={t('payment.voucherCode')} value={booking.voucher.code} mono copy />
                                    <Row icon={FiInfo} label={t('payment.voucherName')} value={booking.voucher.name} />
                                    <Row
                                        icon={FiDollarSign}
                                        label={t('payment.discount')}
                                        value={
                                            booking.voucher.discountType === 'PERCENT'
                                                ? `${booking.voucher.discountValue}%`
                                                : fmtVND(booking.voucher.discountValue)
                                        }
                                    />
                                </>
                            ) : (
                                <p className="py-3 text-xs text-slate-400">{t('payment.noVoucher')}</p>
                            )}
                        </Card>
                    )}
                </div>

                {/* ── ACTIONS ── */}
                <motion.div
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.72 }}
                    className="flex flex-wrap items-center gap-3 mt-7"
                >
                    <Link to="/">
                        <button className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold
              bg-slate-900 hover:bg-slate-700 dark:bg-white dark:text-slate-900 dark:hover:bg-slate-100
              text-white transition-all duration-200 shadow-sm hover:shadow-md active:scale-95">
                            <FiHome size={14} />
                            {t('payment.home')}
                        </button>
                    </Link>

                    {!isSuccess && booking?.paymentSummary?.remaining > 0 && !['CANCELLED', 'CHECKED_OUT'].includes(booking.status) && (
                        <Link to="/payment" state={{
                            bookingId, amount: booking.paymentSummary.remaining,
                            originalTotalAmount: booking.totalPrice, paymentScope: 'BALANCE_ONLY',
                            roomName: booking.room?.number, checkIn: booking.checkinDate, checkOut: booking.checkoutDate
                        }}>
                            <button className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold
                bg-amber-500 hover:bg-amber-600 text-white transition-all duration-200
                shadow-sm hover:shadow-md active:scale-95">
                                <FiRefreshCw size={14} />
                                {t('payment.retry')}
                            </button>
                        </Link>
                    )}

                    <Link to={bookingPath}>
                        <button className="inline-flex items-center gap-2 rounded-xl px-5 py-2.5 text-sm font-semibold
              border border-slate-200 dark:border-slate-700 text-slate-700 dark:text-slate-200
              hover:bg-slate-100 dark:hover:bg-slate-800 transition-all duration-200 active:scale-95">
                            <FiList size={14} />
                            {role === 'staff' || role === 'admin' ? t('nav.bookings') : t('payment.myBookings')}
                        </button>
                    </Link>
                </motion.div>

                {/* ── FOOTER NOTE ── */}
                <motion.p
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    transition={{ delay: 0.85 }}
                    className="mt-8! text-center! text-[11px]! text-slate-400! dark:text-slate-600!"
                >
                    {t('payment.footerSecuredBy')} · {new Date().getFullYear()} · {t('payment.footerTxnId')}: {info.txnRef || '—'}
                </motion.p>
            </div>
        </div>
    );
}
