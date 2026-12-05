import { SearchIcon } from '../../internal/icons';
import { Input, type InputProps } from '../input/Input';

export type SearchInputProps = Omit<InputProps, 'type' | 'prefix'>;

/** An Input with a search icon and a clear button. */
export function SearchInput({ placeholder = 'Search…', clearable = true, ...rest }: SearchInputProps) {
  return <Input type="search" placeholder={placeholder} clearable={clearable} prefix={<SearchIcon />} {...rest} />;
}
