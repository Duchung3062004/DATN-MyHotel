import React from 'react'
import { Form, Input, Select, Radio, Card, Row, Col } from 'antd'

const { Option } = Select

const SettingGeneralTab = ({ form, initialValues, onFinish }) => {
    return (
        <Form
            form={form}
            layout="vertical"
            initialValues={initialValues}
            onFinish={onFinish}
        >
            <Row gutter={[24, 24]}>
                <Col span={12}>
                    <Card title="Thông tin cơ bản" size="small">
                        <Form.Item
                            name="siteName"
                            label="Tên hệ thống"
                            rules={[{ required: true, message: 'Vui lòng nhập tên hệ thống' }]}
                        >
                            <Input placeholder="Nhập tên hệ thống" />
                        </Form.Item>

                        <Form.Item
                            name="siteDescription"
                            label="Mô tả hệ thống"
                        >
                            <Input.TextArea rows={3} placeholder="Nhập mô tả hệ thống" />
                        </Form.Item>
                    </Card>
                </Col>

                <Col span={12}>
                    <Card title="Cài đặt hiển thị" size="small">
                        <Form.Item
                            name="timezone"
                            label="Múi giờ"
                        >
                            <Select>
                                <Option value="Asia/Ho_Chi_Minh">Asia/Ho_Chi_Minh</Option>
                                <Option value="UTC">UTC</Option>
                                <Option value="America/New_York">America/New_York</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            name="language"
                            label="Ngôn ngữ"
                        >
                            <Select>
                                <Option value="vi">Tiếng Việt</Option>
                                <Option value="en">English</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            name="currency"
                            label="Đơn vị tiền tệ"
                        >
                            <Select>
                                <Option value="VND">VND (Việt Nam Đồng)</Option>
                                <Option value="USD">USD (US Dollar)</Option>
                                <Option value="EUR">EUR (Euro)</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            name="dateFormat"
                            label="Định dạng ngày"
                        >
                            <Select>
                                <Option value="DD/MM/YYYY">DD/MM/YYYY</Option>
                                <Option value="MM/DD/YYYY">MM/DD/YYYY</Option>
                                <Option value="YYYY-MM-DD">YYYY-MM-DD</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            name="timeFormat"
                            label="Định dạng giờ"
                        >
                            <Radio.Group>
                                <Radio value="12h">12 giờ (AM/PM)</Radio>
                                <Radio value="24h">24 giờ</Radio>
                            </Radio.Group>
                        </Form.Item>
                    </Card>
                </Col>
            </Row>
        </Form>
    )
}

export default SettingGeneralTab
