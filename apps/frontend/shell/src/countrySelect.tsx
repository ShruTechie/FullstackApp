
import React from "react";
import { Select } from "antd";
import { getData, Country } from "country-list";
import ReactCountryFlag from "react-country-flag";

interface CountrySelectProps {
  value?: string;
  onChange?: (value: string) => void;
}

const countries: Country[] = getData();

const CountrySelect: React.FC<CountrySelectProps> = ({
  value,
  onChange,
}) => {
  return (
    <Select
      showSearch
      placeholder="Select country"
      value={value || undefined}
      onChange={onChange}
      optionFilterProp="label"
      style={{ width: "100%" }}
      options={countries.map((country) => ({
        value: country.name,
        label: country.name,
        countryCode: country.code,
      }))}
      optionRender={(option) => {
        const country = countries.find(
          (c: Country) => c.name === option.value
        );

        return (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 10,
            }}
          >
            {country && (
              <ReactCountryFlag
                countryCode={country.code}
                svg
                style={{
                  width: "20px",
                  height: "15px",
                }}
              />
            )}

            <span>{option.label}</span>
          </div>
        );
      }}
    />
  );
};

export default CountrySelect;
