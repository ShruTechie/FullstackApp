
import React from "react";
import { Select } from "antd";
import { Country, State } from "country-state-city";

interface StateSelectProps {
  countryName?: string;
  value?: string;
  onChange?: (value: string) => void;
}

const StateSelect: React.FC<StateSelectProps> = ({
  countryName,
  value,
  onChange,
}) => {
  const country = Country.getAllCountries().find(
    (c) => c.name === countryName
  );

  const states = country
    ? State.getStatesOfCountry(country.isoCode)
    : [];

  return (
    <Select
      showSearch
      placeholder="Select State"
      value={value || undefined}
      onChange={onChange}
      optionFilterProp="label"
      disabled={!country}
      style={{ width: "100%" }}
      options={states.map((state) => ({
        value: state.name,
        label: state.name,
      }))}
    />
  );
};

export default StateSelect;
