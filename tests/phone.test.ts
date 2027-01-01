import { describe, expect, it } from 'vitest';
import { notListed } from '../src/lib/phone';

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
