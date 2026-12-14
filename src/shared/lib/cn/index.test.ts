import { describe, expect, it } from 'vitest';

import { cn } from '.';

describe('cn', () => {
  it.each([
    ['joins plain classes', ['flex', 'gap-2'], 'flex gap-2'],
    ['drops falsy entries', ['flex', false, null, undefined, 0, ''], 'flex'],
    ['keeps a class a condition turned on', ['flex', true && 'gap-2'], 'flex gap-2'],
    ['reads arrays and objects', [['flex', { 'gap-2': true, 'gap-4': false }]], 'flex gap-2'],
    ['lets the later of two conflicting utilities win', ['px-2', 'px-4'], 'px-4'],
    ['keeps a variant beside the base utility', ['px-2', 'md:px-4'], 'px-2 md:px-4'],
  ])('%s', (_name, inputs, expected) => {
    expect(cn(...inputs)).toBe(expected);
  });

  describe('the custom type steps are font sizes, not colors', () => {
    it.each([
      'text-page-title',
      'text-card-title',
      'text-card-title-mobile',
      'text-card-body',
      'text-card-salary',
      'text-badge',
      'text-logo-letter',
      'text-logo-letter-mobile',
      'text-card-date',
      'text-logo-letter-details',
      'text-logo-letter-details-mobile',
      'text-details-title-mobile',
      'text-details-company',
      'text-details-label',
      'text-details-action',
      'text-details-heading',
      'text-details-body',
    ])('%s keeps a text color beside it', (step) => {
      expect(cn(step, 'text-link')).toBe(`${step} text-link`);
      expect(cn('text-link', step)).toBe(`text-link ${step}`);
    });

    it('lets a later type step replace an earlier one', () => {
      expect(cn('text-card-title', 'text-card-body')).toBe('text-card-body');
      expect(cn('text-lg', 'text-badge')).toBe('text-badge');
    });

    it('lets a later text color replace an earlier one', () => {
      expect(cn('text-link text-card-title', 'text-muted')).toBe('text-card-title text-muted');
    });
  });

  describe('the radius tokens are radii', () => {
    it.each(['rounded-card', 'rounded-card-mobile', 'rounded-control', 'rounded-logo'])(
      '%s is replaced by a later radius',
      (token) => {
        expect(cn(token, 'rounded-full')).toBe('rounded-full');
        expect(cn('rounded-full', token)).toBe(token);
      },
    );

    it('keeps a radius at another breakpoint', () => {
      expect(cn('rounded-card-mobile', 'md:rounded-card')).toBe(
        'rounded-card-mobile md:rounded-card',
      );
    });

    it('lets one radius token replace another', () => {
      expect(cn('rounded-card', 'rounded-logo')).toBe('rounded-logo');
    });
  });

  it('knows the page container width', () => {
    expect(cn('max-w-page', 'max-w-full')).toBe('max-w-full');
  });
});
