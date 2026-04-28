//src/components/ui/CountrySelect.jsx
import { SelectInput } from './SelectInput.jsx';
import { getCountryOptions } from '../../utils/countries.js';

export function CountrySelect({
  value = 'Madagascar',
  onChange,
  className = '',
  includeAll = true,
  preferredCountries = ['Madagascar'],
  ...props
}) {
  const options = getCountryOptions(preferredCountries, includeAll);

  return (
    <SelectInput
      value={value || 'Madagascar'}
      onChange={onChange}
      className={className}
      {...props}
    >
      {options.map((country, index) => (
        <option key={country} value={country}>
          {country}
        </option>
      ))}
    </SelectInput>
  );
}