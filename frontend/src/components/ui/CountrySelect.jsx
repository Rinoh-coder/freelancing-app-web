import { SelectInput } from './SelectInput.jsx';
import { getCountryOptions } from '../../utils/countries.js';

export function CountrySelect({ value = 'Madagascar', onChange, className = '', includeAll = true, preferredCountries = [], ...props }) {
  const options = getCountryOptions(preferredCountries, includeAll);

  return (
    <SelectInput value={value || 'Madagascar'} onChange={onChange} className={className} {...props}>
      {options.map((country) => (
        <option key={country} value={country}>{country}</option>
      ))}
    </SelectInput>
  );
}
