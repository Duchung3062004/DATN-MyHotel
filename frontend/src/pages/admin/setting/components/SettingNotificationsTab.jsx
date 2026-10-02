import React from 'react'
import { Form, Switch, Input, Button, Space, Card, Row, Col } from 'antd'
import { BiTestTube } from 'react-icons/bi'

const SettingNotificationsTab = ({ form, initialValues, onFinish, onTestEmail }) => {
    return (
        <Form
            form={form}
            layout="vertical"
            initialValues={initialValues}
            onFinish={onFinish}
        >
            <Row gutter={[24, 24]}>
                <Col span={12}>
                    <Card title="Cài đặt thông báo" size="small">
                        <Form.Item
                            name="emailNotifications"
                            label="Thông báo email"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="smsNotifications"
                            label="Thông báo SMS"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="pushNotifications"
                            label="Thông báo đẩy"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="emailFrom"
                            label="Email gửi đi"
                        >
                            <Input placeholder="noreply@example.com" />
                        </Form.Item>

                        <Space>
                            <Button onClick={onTestEmail}>
                                <BiTestTube />
                                Test Email
                            </Button>
                        </Space>
                    </Card>
                </Col>

                <Col span={12}>
                    <Card title="Loại thông báo" size="small">
                        <Form.Item
                            name={['notificationTypes', 'newUser']}
                            label="Người dùng mới"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name={['notificationTypes', 'newTicket']}
                            label="Yêu cầu mới"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name={['notificationTypes', 'newBill']}
                            label="Hóa đơn mới"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name={['notificationTypes', 'paymentReceived']}
                            label="Thanh toán nhận được"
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

export default SettingNotificationsTab
