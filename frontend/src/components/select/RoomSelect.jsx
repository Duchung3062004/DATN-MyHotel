import React, { useState, useEffect, useCallback } from "react";
import { Select, Spin } from "antd";
import _ from "lodash";
import apiClient from "@/utils/http";
import { API_BASE_URL } from "@/constants";
import { useTranslation } from "react-i18next";

const loadRoomsFromAPI = (inputValue, hotelId, callback) => {
  apiClient
    .get(`${API_BASE_URL}/rooms`, {
      params: {
        limit: 100,
        hotelId: hotelId,
        status: 'AVAILABLE',
        search: inputValue || "",
      },
    })
    .then((response) => {
      const rooms = (response.data?.data?.items || []).map((item) => ({
        label: item.number,
        value: item.id,
        id: item.id,
        number: item.number,
        ...item,
      }));
      callback(rooms);
    })
    .catch(() => callback([]));
};

const debouncedLoadRooms = _.debounce(loadRoomsFromAPI, 300);

const RoomSelect = ({ value, onChange, disabled, mode, style, placeholder: customPlaceholder, hotelId, onItemSelect }) => {
  const { t } = useTranslation();
  const [options, setOptions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedValue, setSelectedValue] = useState(undefined);

  const loadOptions = useCallback((search, hId) => {
    setLoading(true);
    debouncedLoadRooms(search, hId, (data) => {
      setOptions(data);
      setLoading(false);
    });
  }, []);

  useEffect(() => {
    setSelectedValue(undefined);
    setOptions([]);
    if (hotelId) {
      loadOptions("", hotelId);
    }
  }, [hotelId, loadOptions]);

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

  const handleSearch = (input) => {
    loadOptions(input, hotelId);
  };

  const handleChange = (selectedId) => {
    setSelectedValue(selectedId);
    onChange?.(selectedId);
    const item = selectedId ? options.find((opt) => opt.value === selectedId) : undefined;
    onItemSelect?.(item);
  };

  return (
    <Select
      mode={mode}
      placeholder={customPlaceholder || t("select.room", "Select room")}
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

export default RoomSelect;
