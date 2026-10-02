import apiClient from '@utils/http'
import { API_BASE_URL } from '@constants'

export const paymentService = {
    // Tạo URL thanh toán VNPay
    createPaymentUrl: async (bookingId, amount) => {
        const res = await apiClient.post(`${API_BASE_URL}/payment-vnpay/create-payment-url`, {
            bookingId,
            amount,
        });
        return res.data;
    },

    // Lấy trạng thái thanh toán
    getPaymentStatus: async (bookingId) => {
        const res = await apiClient.get(`${API_BASE_URL}/payment-vnpay/status/${bookingId}`);
        return res.data;
    },
};


