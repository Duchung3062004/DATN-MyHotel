import React from 'react'
import { Form, Switch, Input, Select, Card, Row, Col } from 'antd'

const { Option } = Select
const { TextArea } = Input

const SettingMaintenanceTab = ({ form, initialValues, onFinish }) => {
    return (
        <Form
            form={form}
            layout="vertical"
            initialValues={initialValues}
            onFinish={onFinish}
        >
            <Row gutter={[24, 24]}>
                <Col span={12}>
                    <Card title="Chế độ bảo trì" size="small">
                        <Form.Item
                            name="maintenanceMode"
                            label="Bật chế độ bảo trì"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="maintenanceMessage"
                            label="Thông báo bảo trì"
                        >
                            <TextArea rows={3} placeholder="Nhập thông báo bảo trì" />
                        </Form.Item>
                    </Card>
                </Col>

                <Col span={12}>
                    <Card title="Cài đặt hệ thống" size="small">
                        <Form.Item
                            name="logLevel"
                            label="Mức độ log"
                        >
                            <Select>
                                <Option value="debug">Debug</Option>
                                <Option value="info">Info</Option>
                                <Option value="warn">Warning</Option>
                                <Option value="error">Error</Option>
                            </Select>
                        </Form.Item>

                        <Form.Item
                            name="cacheEnabled"
                            label="Bật cache"
                            valuePropName="checked"
                        >
                            <Switch />
                        </Form.Item>

                        <Form.Item
                            name="monitoringEnabled"
                            label="Bật giám sát"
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

export default SettingMaintenanceTab
