import React, { useState, useEffect } from "react";
import { Select, Spin } from "antd";
import _ from "lodash";
import apiClient from "@/utils/http";
import { API_BASE_URL } from "@/constants";
import { useTranslation } from "react-i18next";

// Debounced function to load hotels
const debouncedLoadHotels = _.debounce((inputValue, callback) => {
  apiClient
    .get(`${API_BASE_URL}/hotels`, {
      params: {
        limit: 100,
        search: inputValue || "",
      },
    })
    .then((response) => {
      const hotels = (response.data?.data?.items || []).map((item) => ({
        label: item.name,
        value: item.id,
        id: item.id,
        name: item.name,
        ...item,
      }));
      callback(hotels);
    })
    .catch(() => callback([]));
}, 300);

const HotelSelect = ({ value, onChange, disabled, mode, style, placeholder: customPlaceholder }) => {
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
    debouncedLoadHotels(search, (data) => {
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
      placeholder={customPlaceholder || t("select.hotel", "Select hotel")}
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

export default HotelSelect;
