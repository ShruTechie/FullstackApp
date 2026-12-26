
import React from "react";
import { Select } from "antd";
import { Country, State, City } from "country-state-city";

interface CitySelectProps {
  countryName?: string;
  stateName?: string;
  value?: string;
  onChange?: (value: string) => void;
}

const CitySelect: React.FC<CitySelectProps> = ({
  countryName,
  stateName,
  value,
  onChange,
}) => {
  const country = Country.getAllCountries().find(
    (c) => c.name === countryName
  );

  const state = country
    ? State.getStatesOfCountry(country.isoCode).find(
        (s) => s.name === stateName
      )
    : undefined;

  const cities =
    country && state
      ? City.getCitiesOfState(country.isoCode, state.isoCode)
      : [];

  return (
    <Select
      showSearch
      placeholder="Select City"
      value={value || undefined}
      onChange={onChange}
      optionFilterProp="label"
      disabled={!country || !state}
      style={{ width: "100%" }}
      options={cities.map((city) => ({
        value: city.name,
        label: city.name,
      }))}
    />
  );
};

export default CitySelect;
