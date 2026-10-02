import { useMemo, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { useTranslation } from 'react-i18next';
import { Alert, Button, Card, Divider, Radio, Tag } from 'antd';
import { FiArrowLeft, FiCalendar, FiCheckCircle, FiCreditCard, FiDollarSign, FiHome, FiShield, FiTag } from 'react-icons/fi';
import { paymentService } from '../services/paymentService';

const formatVND = (amount, locale = 'vi') =>
    new Intl.NumberFormat(locale === 'vi' ? 'vi-VN' : 'en-US', {
        style: 'currency',
        currency: 'VND',
        maximumFractionDigits: 0,
    }).format(Number(amount) || 0);

const formatDate = (dateString, locale = 'vi') => {
    if (!dateString) return '--';
    const dt = new Date(dateString);
    if (Number.isNaN(dt.getTime())) return dateString;
    return new Intl.DateTimeFormat(locale === 'vi' ? 'vi-VN' : 'en-US', { dateStyle: 'medium' }).format(dt);
};

export default function PaymentPage() {
    const { t, i18n } = useTranslation();
    const location = useLocation();
    const navigate = useNavigate();
    const [loading, setLoading] = useState(false);
    const [error, setError] = useState('');
    const [paymentOption, setPaymentOption] = useState('DEPOSIT_50');
    const lang = i18n.language?.startsWith('en') ? 'en' : 'vi';

    const {
        bookingId,
        amount,
        roomName,
        checkIn,
        checkOut,
        roomAmount,
        discountAmount,
        rentalDays,
        voucherCode,
        paymentScope,
        originalTotalAmount,
    } = location.state || {};

    const finalAmount = Number(amount) || 0;
    const isBalanceOnlyPayment = paymentScope === 'BALANCE_ONLY';
    const baseAmount = Number(roomAmount) || (isBalanceOnlyPayment ? Number(originalTotalAmount) || finalAmount : finalAmount);
    const discount = Number(discountAmount) || 0;
    const nights = Number(rentalDays) || 0;

    const payableAmount = useMemo(() => {
        if (isBalanceOnlyPayment) return finalAmount;
        if (paymentOption === 'DEPOSIT_50') return Math.ceil(finalAmount * 0.5);
        return finalAmount;
    }, [finalAmount, paymentOption, isBalanceOnlyPayment]);

    const showBreakdown = useMemo(
        () => baseAmount > 0 || discount > 0 || nights > 0,
        [baseAmount, discount, nights]
    );

    const handlePayment = async () => {
        if (!bookingId || !payableAmount) {
            setError(t('payment.page.invalidBookingInfo'));
            return;
        }

        setLoading(true);
        setError('');

        try {
            const result = await paymentService.createPaymentUrl(bookingId, payableAmount);
            if (result.success && result.paymentUrl) {
                window.location.href = result.paymentUrl;
                return;
            }
            setError(t('payment.page.createUrlFailed'));
        } catch (err) {
            setError(err.response?.data?.message || t('payment.page.serverConnectionError'));
        } finally {
            setLoading(false);
        }
    };

    if (!bookingId) {
        return (
            <div className="min-h-[60vh] flex items-center justify-center px-4 py-10 bg-slate-50 dark:bg-slate-950">
                <Card className="w-full! max-w-xl! border-slate-200! dark:border-slate-800! bg-white! dark:bg-slate-900!">
                    <div className="text-center">
                        <h2 className="text-xl font-semibold text-slate-900 dark:text-slate-100">
                            {t('payment.page.notFoundTitle')}
                        </h2>
                        <p className="mt-2 text-slate-600 dark:text-slate-400">{t('payment.page.notFoundDescription')}</p>
                        <Button
                            type="primary"
                            className="mt-5!"
                            icon={<FiHome />}
                            onClick={() => navigate('/')}
                        >
                            {t('payment.page.backHome')}
                        </Button>
                    </div>
                </Card>
            </div>
        );
    }

    return (
        <div className="min-h-screen bg-linear-to-br from-slate-100 via-slate-50 to-indigo-100 dark:from-slate-950 dark:via-slate-900 dark:to-slate-900 px-4 py-8 md:py-12">
            <div className="mx-auto max-w-5xl space-y-5">
                <div className="rounded-3xl bg-linear-to-r from-indigo-600 via-blue-600 to-sky-600 px-6 py-7 md:px-8 md:py-8 shadow-xl">
                    <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-5">
                        <div>
                            <p className="text-white/80 text-xs uppercase tracking-widest">{t('payment.page.titleLabel')}</p>
                            <h1 className="text-white text-2xl md:text-3xl font-bold mt-1">{t('payment.page.title')}</h1>
                            <p className="text-white/85 mt-2 text-sm">{t('payment.page.subtitle')}</p>
                        </div>

                        <div className="rounded-2xl border border-white/30 bg-white/15 backdrop-blur-md px-4 py-3 min-w-[220px]">
                            <div className="flex items-center gap-2 text-white/80 text-xs uppercase tracking-wider">
                                <FiDollarSign />
                                {t('payment.page.totalPayable')}
                            </div>
                            <div className="text-white text-2xl font-bold mt-1">{formatVND(payableAmount, lang)}</div>
                        </div>
                    </div>
                </div>

                {error && (
                    <Alert
                        type="error"
                        showIcon
                        message={error}
                        className="rounded-xl! border-rose-200! dark:border-rose-700/50!"
                    />
                )}

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
                    <Card
                        className="lg:col-span-2 rounded-2xl! border-slate-200! dark:border-slate-800! bg-white! dark:bg-slate-900!"
                        styles={{ body: { padding: 20 } }}
                    >
                        <div className="flex items-center gap-2 mb-4 text-slate-800 dark:text-slate-100">
                            <FiCheckCircle className="text-indigo-500!" />
                            <h2 className="text-lg font-semibold">{t('payment.page.bookingSummary')}</h2>
                        </div>

                        <div className="space-y-3 text-sm">
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400">{t('payment.page.room')}</span>
                                <span className="font-medium text-slate-800 dark:text-slate-100 text-right">{roomName || '--'}</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400">{t('payment.page.bookingId')}</span>
                                <span className="font-mono text-xs md:text-sm text-slate-800 dark:text-slate-100 break-all text-right">{bookingId}</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><FiCalendar size={14} />{t('payment.page.checkIn')}</span>
                                <span className="font-medium text-slate-800 dark:text-slate-100">{formatDate(checkIn, lang)}</span>
                            </div>
                            <div className="flex items-center justify-between gap-4">
                                <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><FiCalendar size={14} />{t('payment.page.checkOut')}</span>
                                <span className="font-medium text-slate-800 dark:text-slate-100">{formatDate(checkOut, lang)}</span>
                            </div>
                            {voucherCode && (
                                <div className="flex items-center justify-between gap-4">
                                    <span className="text-slate-500 dark:text-slate-400 flex items-center gap-2"><FiTag size={14} />{t('payment.page.voucher')}</span>
                                    <Tag color="gold" className="m-0">{voucherCode}</Tag>
                                </div>
                            )}
                        </div>

                        {showBreakdown && (
                            <>
                                <Divider className="my-4!" />
                                <div className="space-y-2 text-sm">
                                    <div className="flex items-center justify-between">
                                        <span className="text-slate-500 dark:text-slate-400">
                                            {t('payment.page.baseAmount')}
                                            {nights > 0 ? ` (${nights} ${t('payment.page.nights')})` : ''}
                                        </span>
                                        <span className="text-slate-700 dark:text-slate-200">{formatVND(baseAmount, lang)}</span>
                                    </div>
                                    <div className="flex items-center justify-between">
                                        <span className="text-emerald-600 dark:text-emerald-400">{t('payment.page.discount')}</span>
                                        <span className="text-emerald-600 dark:text-emerald-400">-{formatVND(discount, lang)}</span>
                                    </div>
                                    <Divider className="my-3!" />
                                    <div className="flex items-center justify-between">
                                        <span className="font-semibold text-slate-900 dark:text-slate-100">{t('payment.page.finalTotal')}</span>
                                        <span className="font-bold text-xl text-indigo-600 dark:text-indigo-400">
                                            {formatVND(finalAmount, lang)}
                                        </span>
                                    </div>
                                </div>
                            </>
                        )}
                    </Card>

                    <Card
                        className="rounded-2xl! border-slate-200! dark:border-slate-800! bg-white! dark:bg-slate-900!"
                        styles={{ body: { padding: 20 } }}
                    >
                        <h3 className="text-base font-semibold text-slate-900 dark:text-slate-100">{t('payment.page.paymentMethod')}</h3>
                        <div className="mt-4">
                            <h4 className="text-sm font-medium text-slate-700 dark:text-slate-200 mb-2">
                                {t('payment.page.paymentOptionLabel')}
                            </h4>
                            {isBalanceOnlyPayment ? (
                                <div className="rounded-xl border border-indigo-200 dark:border-indigo-900/60 bg-indigo-50 dark:bg-indigo-900/20 px-3 py-2 text-sm text-indigo-700 dark:text-indigo-300 font-medium">
                                    {t('payment.page.remainingOption')} ({formatVND(finalAmount, lang)})
                                </div>
                            ) : (
                                <Radio.Group
                                    value={paymentOption}
                                    onChange={(e) => setPaymentOption(e.target.value)}
                                    className="w-full"
                                >
                                    <div className="flex flex-col gap-2">
                                        <Radio value="DEPOSIT_50">
                                            {t('payment.page.depositOption')} ({formatVND(Math.ceil(finalAmount * 0.5), lang)})
                                        </Radio>
                                        <Radio value="FULL_100">
                                            {t('payment.page.fullOption')} ({formatVND(finalAmount, lang)})
                                        </Radio>
                                    </div>
                                </Radio.Group>
                            )}
                        </div>
                        <div className="mt-3 rounded-xl border border-blue-200 dark:border-blue-900/60 bg-blue-50 dark:bg-blue-900/20 px-4 py-3">
                            <div className="flex items-center gap-2 text-blue-700 dark:text-blue-300 font-medium">
                                <FiCreditCard />
                                VNPAY
                            </div>
                            <p className="text-xs text-blue-600 dark:text-blue-300/90 mt-1">{t('payment.page.paymentMethodDescription')}</p>
                        </div>

                        <div className="mt-4 rounded-xl border border-amber-200 dark:border-amber-900/60 bg-amber-50 dark:bg-amber-900/20 px-4 py-3 text-sm text-amber-700 dark:text-amber-300">
                            <div className="flex items-start gap-2">
                                <FiShield className="mt-0.5" />
                                <span>
                                    {t('payment.page.securityNote')}
                                    {' '}
                                    {t('payment.page.selectedAmount', { amount: formatVND(payableAmount, lang) })}
                                </span>
                            </div>
                        </div>

                        <div className="mt-5 space-y-2!">
                            <Button
                                type="primary"
                                size="large"
                                block
                                loading={loading}
                                icon={<FiCreditCard />}
                                onClick={handlePayment}
                                className="h-11! bg-linear-to-r! from-indigo-600! to-blue-600! border-0! shadow-md! hover:shadow-lg!"
                            >
                                {loading ? t('payment.page.creatingLink') : t('payment.page.payNow')}
                            </Button>

                            <Button
                                size="large"
                                block
                                icon={<FiArrowLeft />}
                                onClick={() => navigate(-1)}
                                className="h-11!"
                            >
                                {t('payment.page.back')}
                            </Button>
                        </div>
                    </Card>
                </div>
            </div>
        </div>
    );
}
