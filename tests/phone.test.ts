import { describe, expect, it } from 'vitest';
import { notListed, phoneProblem } from '../src/lib/phone';

describe('importing phone contacts', () => {
  it('skips people already listed, repeats and entries without a number', () => {
    const found = [
      { name: 'Njeri', phone: '+254 712 345 678' },
      { name: 'Kamau', phone: '0700 000 000' },
      { name: 'Kamau work', phone: '0700000000' },
      { name: 'No number', phone: '' },
    ];
    expect(notListed(found, [{ name: 'Aunty Njeri', phone: '0712345678' }]).map((p) => p.name)).toEqual(['Kamau']);
  });
});

describe('one person per phone number', () => {
  const listed = [{ id: '1', name: 'Njeri', phone: '0712 345 678' }];
  it('refuses the same number written differently', () => {
    expect(phoneProblem('+254712345678', undefined, listed)).toBe('Njeri is already listed with this number.');
  });
  it('lets a person keep their own number, and asks for a missing one', () => {
    expect(phoneProblem('0712345678', '1', listed)).toBe('');
    expect(phoneProblem('', undefined, listed)).toBe('Enter their phone number.');
  });
});
