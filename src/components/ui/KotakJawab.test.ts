import { expect, it } from 'vitest';
import { susunJawaban } from './KotakJawab.tsx';

it('susunJawaban', () => {
  expect(susunJawaban('pecahan', '', '3', '4')).toBe('3/4');
  expect(susunJawaban('pecahan', '', '3', '')).toBe('');
  expect(susunJawaban('campuran', '2', '1', '4')).toBe('2 1/4');
  expect(susunJawaban('campuran', '', '1', '4')).toBe('1/4');
  expect(susunJawaban('campuran', '0', '1', '4')).toBe('1/4');
  expect(susunJawaban('campuran', '3', '', '')).toBe('3');
  expect(susunJawaban('angka', '', '12', '')).toBe('12');
});
