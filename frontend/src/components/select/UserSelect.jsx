import React, { useState, useEffect } from "react";
import { Select, Spin } from "antd";
import _ from "lodash";
import apiClient from "@/utils/http";
import { API_BASE_URL } from "@/constants";
import { useTranslation } from "react-i18next";

// Debounced function to load users
const debouncedLoadUsers = _.debounce((inputValue, callback) => {
  apiClient
    .get(`${API_BASE_URL}/users`, {
      params: {
        limit: 100,
        role_id: '770e8400-e29b-41d4-a716-446655440003',
        search: inputValue || "",
      },
    })
    .then((response) => {
      const users = (response.data?.data?.items || []).map((item) => ({
        label: item.fullName,
        value: item.id,
        id: item.id,
        fullName: item.fullName,
        ...item,
      }));
      callback(users);
    })
    .catch(() => callback([]));
}, 300);

const UserSelect = ({ value, onChange, disabled, mode, style, placeholder: customPlaceholder }) => {
  const { t } = useTranslation();
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedValue, setSelectedValue] = useState(undefined);

  // Load initial options
  useEffect(() => {
    loadOptions("");
  }, []);

  // Update selected value when prop changes
  useEffect(() => {
    if (value) {
      if (typeof value === "object" && value.id) {
        setSelectedValue(value.id);
      } else if (typeof value === "string" || typeof value === "number") {
        setSelectedValue(value);
      }
    } else {
      setSelectedValue(undefined);
    }
  }, [value]);

  const loadOptions = (search) => {
    setLoading(true);
    debouncedLoadUsers(search, (data) => {
      setOptions(data);
      setLoading(false);
    });
  };

  const handleSearch = (input) => {
    loadOptions(input);
  };

  const handleChange = (selectedId) => {
    setSelectedValue(selectedId);
    onChange?.(selectedId);
  };

  return (
    <Select
      mode={mode}
      placeholder={customPlaceholder || t("select.user", "Select user")}
      disabled={disabled}
      value={selectedValue}
      onChange={handleChange}
      onSearch={handleSearch}
      options={options}
      loading={loading}
      notFoundContent={loading ? <Spin size="small" /> : null}
      filterOption={false}
      allowClear
      showSearch
      style={{ width: "100%", ...style }}
      optionLabelProp="label"
    />
  );
};

export default UserSelect;
