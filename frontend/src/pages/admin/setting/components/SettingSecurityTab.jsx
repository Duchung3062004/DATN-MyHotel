import React from 'react'
import { Form, InputNumber, Switch, Card, Row, Col } from 'antd'

const SettingSecurityTab = ({ form, initialValues, onFinish }) => {
    return (
        <Form
            form={form}
            layout="vertical"
            initialValues={initialValues}
            onFinish={onFinish}
        >
            <Row gutter={[24, 24]}>
                <Col span={12}>
                    <Card title="Cài đặt mật khẩu" size="small">
                        <Form.Item
                            name="passwordMinLength"
                            label="Độ dài tối thiểu"
                        >
                            <InputNumber min={6} max={20} style={{ width: '100%' }} />
                        </Form.Item>

                        <Form.Item
                            name="passwordRequireUppercase"
                            label="Yêu cầu chữ hoa"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="passwordRequireLowercase"
                            label="Yêu cầu chữ thường"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="passwordRequireNumbers"
                            label="Yêu cầu số"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>
                    </Card>
                </Col>

                <Col span={12}>
                    <Card title="Cài đặt phiên đăng nhập" size="small">
                        <Form.Item
                            name="sessionTimeout"
                            label="Thời gian hết hạn (phút)"
                        >
                            <InputNumber min={5} max={480} style={{ width: '100%' }} />
                        </Form.Item>

                        <Form.Item
                            name="maxLoginAttempts"
                            label="Số lần đăng nhập tối đa"
                        >
                            <InputNumber min={3} max={10} style={{ width: '100%' }} />
                        </Form.Item>

                        <Form.Item
                            name="twoFactorAuth"
                            label="Xác thực 2 yếu tố"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="sslRequired"
                            label="Yêu cầu SSL"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>
                    </Card>
                </Col>
            </Row>
        </Form>
    )
}

export default SettingSecurityTab
