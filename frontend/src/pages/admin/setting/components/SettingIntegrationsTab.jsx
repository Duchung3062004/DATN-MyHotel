import React from 'react'
import { Form, Select, Switch, Button, Space, Card, Row, Col } from 'antd'
import { DatabaseOutlined } from '@ant-design/icons'

const { Option } = Select

const SettingIntegrationsTab = ({ form, initialValues, onFinish, onBackupNow }) => {
    return (
        <Form
            form={form}
            layout="vertical"
            initialValues={initialValues}
            onFinish={onFinish}
        >
            <Row gutter={[24, 24]}>
                <Col span={12}>
                    <Card title="Cổng thanh toán" size="small">
                        <Form.Item
                            name="paymentGateway"
                            label="Cổng thanh toán"
                        >
                            <Select>
                                <Option value="vnpay">VNPay</Option>
                                <Option value="momo">MoMo</Option>
                                <Option value="zalopay">ZaloPay</Option>
                                <Option value="stripe">Stripe</Option>
                            </Select>
                        </Form.Item>
                    </Card>
                </Col>

                <Col span={12}>
                    <Card title="Dịch vụ email" size="small">
                        <Form.Item
                            name="emailService"
                            label="Dịch vụ email"
                        >
                            <Select>
                                <Option value="smtp">SMTP</Option>
                                <Option value="sendgrid">SendGrid</Option>
                                <Option value="mailgun">Mailgun</Option>
                                <Option value="ses">AWS SES</Option>
                            </Select>
                        </Form.Item>
                    </Card>
                </Col>
            </Row>

            <Row gutter={[24, 24]} className="mt-4">
                <Col span={12}>
                    <Card title="Lưu trữ đám mây" size="small">
                        <Form.Item
                            name="storageProvider"
                            label="Nhà cung cấp"
                        >
                            <Select>
                                <Option value="local">Local Storage</Option>
                                <Option value="aws">AWS S3</Option>
                                <Option value="google">Google Cloud</Option>
                                <Option value="azure">Azure Blob</Option>
                            </Select>
                        </Form.Item>
                    </Card>
                </Col>

                <Col span={12}>
                    <Card title="Sao lưu dữ liệu" size="small">
                        <Form.Item
                            name="backupEnabled"
                            label="Bật sao lưu tự động"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="backupFrequency"
                            label="Tần suất sao lưu"
                        >
                            <Select>
                                <Option value="hourly">Hàng giờ</Option>
                                <Option value="daily">Hàng ngày</Option>
                                <Option value="weekly">Hàng tuần</Option>
                                <Option value="monthly">Hàng tháng</Option>
                            </Select>
                        </Form.Item>

                        <Space>
                            <Button onClick={onBackupNow}>
                                <DatabaseOutlined />
                                Sao lưu ngay
                            </Button>
                        </Space>
                    </Card>
                </Col>
            </Row>
        </Form>
    )
}

export default SettingIntegrationsTab
