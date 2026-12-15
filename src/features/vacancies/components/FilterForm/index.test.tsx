import { screen, waitFor, within } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { describe, expect, it, vi } from 'vitest';

import type { City } from '@/api/cities/citySchema';
import { CITY_FIXTURES } from '@/mocks/fixtures/cities';
import { renderWithProviders } from '@/test/renderWithProviders';

import { useVacancyFilters } from '../../hooks/useVacancyFilters';
import { FilterForm } from '.';

interface FormWithFiltersProps {
  cities?: City[];
}

function FormWithFilters({ cities }: FormWithFiltersProps) {
  const filters = useVacancyFilters(cities);

  return <FilterForm filters={filters} cities={cities} />;
}

function renderForm(url = '/') {
  return renderWithProviders(<FormWithFilters cities={CITY_FIXTURES} />, { url });
}

const searchBox = () =>
  screen.getByRole<HTMLInputElement>('searchbox', { name: 'Посада або компанія' });
const citySelect = () => screen.getByRole<HTMLSelectElement>('combobox', { name: 'Місто' });
const salaryBox = () => screen.getByRole<HTMLInputElement>('textbox', { name: 'Зарплата від' });
const remoteBox = () => screen.getByRole('checkbox', { name: 'Віддалено' });
const submitButton = () => screen.getByRole('button', { name: 'Знайти' });
const clearButton = () => screen.queryByRole('button', { name: 'Очистити пошук' });
const search = () => window.location.search;

describe('FilterForm', () => {
  it('is a labelled form with every field named', () => {
    renderForm();

    expect(screen.getByRole('form', { name: 'Пошук вакансій' })).toBeInTheDocument();
    expect(searchBox()).toHaveAttribute('placeholder', 'Посада або компанія');
    expect(salaryBox()).toHaveAttribute('placeholder', 'Зарплата від');
    expect(salaryBox()).toHaveAttribute('inputmode', 'numeric');
    expect(citySelect()).toBeInTheDocument();
    expect(remoteBox()).not.toBeChecked();
  });

  it('seeds every field from the URL', () => {
    renderForm('/?q=react&city=2&salaryFrom=25000&remote=1');

    expect(searchBox()).toHaveValue('react');
    expect(citySelect()).toHaveValue('2');
    expect(salaryBox()).toHaveValue('25000');
    expect(remoteBox()).toBeChecked();
  });

  it('shows invalid URL values as empty fields and leaves the URL alone', async () => {
    const url = '/?page=abc&city=999&remote=maybe&salaryFrom=-1';

    renderForm(url);

    await waitFor(() => expect(citySelect()).toHaveValue(''));
    expect(remoteBox()).not.toBeChecked();
    expect(salaryBox()).toHaveValue('');
    expect(search()).toBe(url.slice(1));
  });

  it('shows an all-space q as an empty field without the ×, and leaves the URL alone', () => {
    renderForm('/?q=%20');

    expect(searchBox()).toHaveValue('');
    expect(clearButton()).not.toBeInTheDocument();
    expect(search()).toBe('?q=%20');
  });

  describe('the icons', () => {
    it('are 24px boxes: the search glass, the chevron and the ×', async () => {
      renderForm('/?q=a');

      const sizedIcons = document.querySelectorAll('svg.size-6');

      // The glass, the chevron and the ×.
      expect(sizedIcons).toHaveLength(3);
    });
  });

  describe('the search box', () => {
    it('shows each keystroke at once and writes q only after a 300 ms pause', async () => {
      const user = userEvent.setup();

      renderForm('/?page=3');
      // One input event, so a slow machine cannot outlast the pause between keystrokes.
      await user.click(searchBox());
      await user.paste('rea');

      expect(searchBox()).toHaveValue('rea');
      expect(search()).toBe('?page=3');

      await waitFor(() => expect(search()).toBe('?q=rea'));
    });

    it('writes one entry for a burst of typing', async () => {
      const user = userEvent.setup();
      const before = window.history.length;

      renderForm();
      await user.type(searchBox(), 'react');
      await waitFor(() => expect(search()).toBe('?q=react'));

      expect(window.history.length).toBe(before + 1);
    });

    it('keeps a trailing space while typing', async () => {
      const user = userEvent.setup();

      renderForm();
      await user.type(searchBox(), 'react ');

      expect(searchBox()).toHaveValue('react ');
    });

    it('never writes a search of only spaces, and the field drops them', async () => {
      const user = userEvent.setup();
      const before = window.history.length;

      const { router } = renderForm('/?page=2');
      const onNavigate = vi.fn();

      router.subscribe(onNavigate);
      await user.type(searchBox(), '   ');
      await user.click(submitButton());
      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(onNavigate).not.toHaveBeenCalled();
      expect(searchBox()).toHaveValue('');
      expect(search()).toBe('?page=2');
      expect(window.history.length).toBe(before);
    });

    it('writes q at once on "Знайти" and on Enter, mid-debounce', async () => {
      const user = userEvent.setup();

      renderForm();
      await user.type(searchBox(), 'java');
      await user.click(submitButton());

      await waitFor(() => expect(search()).toBe('?q=java'));

      await user.type(searchBox(), 's{Enter}');

      await waitFor(() => expect(search()).toBe('?q=javas'));
    });

    it('writes the empty search at once, dropping q', async () => {
      const user = userEvent.setup();

      renderForm('/?q=react&page=2');
      await user.clear(searchBox());

      await waitFor(() => expect(search()).toBe(''));
    });

    it('shows the × only while it holds text', async () => {
      const user = userEvent.setup();

      renderForm();

      expect(clearButton()).not.toBeInTheDocument();

      await user.type(searchBox(), 'a');

      expect(clearButton()).toBeInTheDocument();

      await user.clear(searchBox());

      expect(clearButton()).not.toBeInTheDocument();
    });

    it('empties the field and q at once with the ×, and focuses the field', async () => {
      const user = userEvent.setup();

      renderForm('/?q=react&city=1');
      await user.click(screen.getByRole('button', { name: 'Очистити пошук' }));

      expect(searchBox()).toHaveValue('');
      expect(searchBox()).toHaveFocus();
      await waitFor(() => expect(search()).toBe('?city=1'));
    });

    it('hides the native cancel button, so there is one ×', () => {
      renderForm('/?q=a');

      expect(searchBox()).toHaveClass('[&::-webkit-search-cancel-button]:hidden');
    });
  });

  describe('a search that returns to the URL’s text', () => {
    it.each([
      ['a URL with a search', '/?q=abc&page=2', 'd{Backspace}', '?q=abc&page=2'],
      ['a URL without one', '/', 'a{Backspace}', ''],
      ['a URL with an invalid page', '/?q=abc&page=abc', 'd{Backspace}', '?q=abc&page=abc'],
      ['a URL with a page spelled 0002', '/?q=abc&page=0002', 'd{Backspace}', '?q=abc&page=0002'],
    ])('writes no history entry on %s', async (_name, url, keys, expected) => {
      const user = userEvent.setup();

      renderForm(url);
      const before = window.history.length;

      await user.click(searchBox());
      await user.keyboard('{End}');
      await user.keyboard(keys);
      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(window.history.length).toBe(before);
      expect(search()).toBe(expected);
    });

    it.each([
      ['a URL without a search, and keeps the page', '/?page=2', '?page=2'],
      ['a URL without anything', '/', ''],
    ])('is undone by the × without an entry on %s', async (_name, url, expected) => {
      const user = userEvent.setup();

      renderForm(url);
      const before = window.history.length;

      await user.type(searchBox(), 'a');
      await user.click(screen.getByRole('button', { name: 'Очистити пошук' }));
      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(window.history.length).toBe(before);
      expect(search()).toBe(expected);
    });

    it('counts a trailing space as the same search: no entry, the page kept', async () => {
      const user = userEvent.setup();

      renderForm('/?q=foo&page=3');
      const before = window.history.length;

      await user.click(searchBox());
      await user.keyboard('{End} ');

      expect(searchBox()).toHaveValue('foo ');

      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(window.history.length).toBe(before);
      expect(search()).toContain('page=3');
    });

    it('keeps an invalid page when only a trailing space is typed', async () => {
      const user = userEvent.setup();

      renderForm('/?q=foo&page=abc');
      await user.click(searchBox());
      await user.keyboard('{End} ');
      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(search()).toContain('page=abc');
    });

    it('writes nothing when "Знайти" follows, either', async () => {
      const user = userEvent.setup();

      renderForm('/?q=abc');
      const before = window.history.length;

      await user.click(searchBox());
      await user.keyboard('{End}d{Backspace}');
      await user.click(submitButton());
      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(window.history.length).toBe(before);
      expect(search()).toBe('?q=abc');
    });
  });

  describe('the city select', () => {
    it('lists "Усі міста" first, then the cities', () => {
      renderForm();

      const options = within(citySelect()).getAllByRole('option');

      expect(options).toHaveLength(CITY_FIXTURES.length + 1);
      expect(options[0]).toHaveTextContent('Усі міста');
      expect(options[0]).toHaveValue('');
      expect(options[1]).toHaveTextContent('Київ');
      expect(options[1]).toHaveValue('1');
    });

    it('writes a search still waiting together with the city, as one entry', async () => {
      const user = userEvent.setup();

      renderForm();
      const before = window.history.length;

      await user.type(searchBox(), 'foo');
      await user.selectOptions(citySelect(), 'Київ');
      await new Promise((resolve) => setTimeout(resolve, 500));

      expect(search()).toBe('?q=foo&city=1');
      expect(window.history.length).toBe(before + 1);
    });

    it('shows a placeholder for the URL’s city while the cities have not loaded', () => {
      renderWithProviders(<FormWithFilters />, { url: '/?city=2' });

      expect(citySelect()).toHaveValue('2');
      expect(screen.getByRole('option', { name: 'Обране місто' })).toBeInTheDocument();
    });

    it('writes the city on change, dropping the page, and Back restores', async () => {
      const user = userEvent.setup();

      renderForm('/?page=2');
      await user.selectOptions(citySelect(), 'Львів');

      await waitFor(() => expect(search()).toBe('?city=2'));

      window.history.back();

      await waitFor(() => expect(search()).toBe('?page=2'));
      await waitFor(() => expect(citySelect()).toHaveValue(''));
    });

    it('lets the User clear a city whose option has not arrived', async () => {
      const user = userEvent.setup();

      renderWithProviders(<FormWithFilters />, { url: '/?city=2' });
      await user.selectOptions(citySelect(), 'Усі міста');

      await waitFor(() => expect(search()).toBe(''));
    });

    it.each([
      ['a city the loaded cities lack', '/?city=999'],
      ['an invalid city', '/?city=abc'],
    ])('writes no entry when "Усі міста" is chosen over %s', async (_name, url) => {
      const user = userEvent.setup();

      renderForm(url);
      const before = window.history.length;

      await user.selectOptions(citySelect(), 'Усі міста');
      await new Promise((resolve) => setTimeout(resolve, 200));

      expect(window.history.length).toBe(before);
      expect(search()).toBe(url.slice(1));
    });
  });

  describe('the remote checkbox', () => {
    it('writes the flag on change, dropping the page, and removes it when cleared', async () => {
      const user = userEvent.setup();

      renderForm('/?page=2');
      await user.click(remoteBox());

      await waitFor(() => expect(search()).toBe('?remote=1'));

      await user.click(remoteBox());

      await waitFor(() => expect(search()).toBe(''));
    });
  });

  describe('the salary box', () => {
    it('keeps digits only and stops at seven', async () => {
      const user = userEvent.setup();

      renderForm();
      await user.type(salaryBox(), '2a5-,.0 0 0');

      expect(salaryBox()).toHaveValue('25000');

      await user.clear(salaryBox());
      await user.type(salaryBox(), '12345678901');

      expect(salaryBox()).toHaveValue('1234567');
    });

    it.each([
      ['007', '7'],
      ['0', '0'],
      ['000', '0'],
      ['0105', '105'],
    ])('drops the leading zeros of %s as it is typed, leaving %s', async (typed, shown) => {
      const user = userEvent.setup();

      renderForm();
      await user.type(salaryBox(), typed);

      expect(salaryBox()).toHaveValue(shown);
    });

    it('rejects a digit that would make eight, wherever it is typed', async () => {
      const user = userEvent.setup();

      renderForm('/?salaryFrom=1234567');
      await user.click(salaryBox());
      await user.keyboard('{Home}9');

      expect(salaryBox()).toHaveValue('1234567');
    });

    it('keeps the caret where it was when an edit is rejected', async () => {
      const user = userEvent.setup();

      renderForm('/?salaryFrom=1234567');
      await user.click(salaryBox());
      salaryBox().setSelectionRange(3, 3);
      await user.keyboard('9');
      // React puts the old value back after the handler; wait a tick for the caret to be set again.
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(salaryBox()).toHaveValue('1234567');
      expect(salaryBox().selectionStart).toBe(3);
      expect(salaryBox().selectionEnd).toBe(3);
    });

    it.each([
      ['a letter typed mid-number', '12345', 2, 'x', '12345', 2],
      ['a zero typed at the start', '5', 0, '0', '5', 0],
    ])(
      'keeps the caret after the same digits when %s is normalized',
      async (_name, url, at, keys, shown, caret) => {
        const user = userEvent.setup();

        renderForm(`/?salaryFrom=${url}`);
        await user.click(salaryBox());
        salaryBox().setSelectionRange(at, at);
        await user.keyboard(keys);
        await new Promise((resolve) => setTimeout(resolve, 0));

        expect(salaryBox()).toHaveValue(shown);
        expect(salaryBox().selectionStart).toBe(caret);
      },
    );

    it('rejects a paste that would make eight digits as a whole', async () => {
      const user = userEvent.setup();

      renderForm('/?salaryFrom=1234');
      await user.click(salaryBox());
      await user.keyboard('{End}');
      await user.paste('56789');

      expect(salaryBox()).toHaveValue('1234');
    });

    it('keeps the digits of a pasted "25 000 грн"', async () => {
      const user = userEvent.setup();

      renderForm();
      await user.click(salaryBox());
      await user.paste('25 000 грн');

      expect(salaryBox()).toHaveValue('25000');
    });

    it.each([
      ['a comma fraction', '25 000,50', '25000'],
      ['a point fraction', '25000.50', '25000'],
      ['a one-digit fraction followed by text', '25 000,5 грн', '25000'],
      ['a point as the thousand separator', '25.000', '25000'],
      ['a comma as the thousand separator', '25,000', '25000'],
      ['a space as the thousand separator', '25 000', '25000'],
      ['thousand separators of a larger number', '1.234.567', '1234567'],
      ['a fraction after thousand separators', '1.234,56', '1234'],
    ])('reads a pasted %s ("%s") as %s', async (_name, pasted, shown) => {
      const user = userEvent.setup();

      renderForm();
      await user.click(salaryBox());
      await user.paste(pasted);

      expect(salaryBox()).toHaveValue(shown);
    });

    it.each<[string, string, [number, number], string, string]>([
      ['over the whole box', '1234567', [0, 7], '25000,50', '25000'],
      ['over the whole box, with a short fraction', '12345', [0, 5], '2,50', '2'],
      ['before the digits already there, ending in a separator', '5', [0, 0], '1,', '15'],
      ['inside the digits already there', '123', [1, 1], '5,5', '1523'],
    ])(
      'reads a fraction in a paste %s only by what was pasted',
      async (_name, box, selection, pasted, shown) => {
        const user = userEvent.setup();

        renderForm(`/?salaryFrom=${box}`);
        await user.click(salaryBox());
        salaryBox().setSelectionRange(selection[0], selection[1]);
        await user.paste(pasted);

        expect(salaryBox()).toHaveValue(shown);
      },
    );

    it.each(['-5', '−5', ' - 5', 'грн -5', '-25000'])(
      'rejects a pasted "%s" whole: a minus before the first digit',
      async (pasted) => {
        const user = userEvent.setup();

        renderForm('/?salaryFrom=123');
        await user.click(salaryBox());
        await user.keyboard('{Home}');
        await user.paste(pasted);

        expect(salaryBox()).toHaveValue('123');
      },
    );

    it('keeps the digits after a pasted minus that is not before the first digit', async () => {
      const user = userEvent.setup();

      renderForm();
      await user.click(salaryBox());
      await user.paste('25-000');

      expect(salaryBox()).toHaveValue('25000');
    });

    it('keeps the digits after a typed separator in the middle of the number', async () => {
      const user = userEvent.setup();

      renderForm('/?salaryFrom=2500');
      await user.click(salaryBox());
      salaryBox().setSelectionRange(2, 2);
      await user.keyboard('.');
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(salaryBox()).toHaveValue('2500');
      expect(salaryBox().selectionStart).toBe(2);
    });

    it('puts the caret after the digits that are kept before it when a fraction is dropped', async () => {
      const user = userEvent.setup();

      renderForm('/?salaryFrom=1234');
      await user.click(salaryBox());
      salaryBox().setSelectionRange(2, 2);
      await user.paste('9,50 ');
      await new Promise((resolve) => setTimeout(resolve, 0));

      expect(salaryBox()).toHaveValue('12934');
      expect(salaryBox().selectionStart).toBe(3);
    });

    it('does not touch the URL while typing, and writes it on "Знайти"', async () => {
      const user = userEvent.setup();

      renderForm('/?page=2');
      await user.type(salaryBox(), '25000');

      expect(search()).toBe('?page=2');

      await user.click(submitButton());

      await waitFor(() => expect(search()).toBe('?salaryFrom=25000'));
    });

    it('writes on Enter, and a zero is a real filter', async () => {
      const user = userEvent.setup();

      renderForm();
      await user.type(salaryBox(), '0{Enter}');

      await waitFor(() => expect(search()).toBe('?salaryFrom=0'));
    });

    it('keeps an unapplied salary when the search, city or remote is written', async () => {
      const user = userEvent.setup();

      renderForm();
      await user.type(salaryBox(), '5000');
      await user.type(searchBox(), 'react');
      await waitFor(() => expect(search()).toBe('?q=react'));
      await user.selectOptions(citySelect(), 'Київ');
      await waitFor(() => expect(search()).toBe('?q=react&city=1'));
      await user.click(remoteBox());
      await waitFor(() => expect(search()).toBe('?q=react&city=1&remote=1'));

      expect(salaryBox()).toHaveValue('5000');
    });

    it('writes no history entry when the submit changes nothing', async () => {
      const user = userEvent.setup();

      renderForm('/?q=react&salaryFrom=5000');
      const before = window.history.length;

      await user.click(submitButton());
      await user.click(submitButton());

      expect(window.history.length).toBe(before);
      expect(search()).toBe('?q=react&salaryFrom=5000');
    });

    it.each([
      '/?salaryFrom=007',
      '/?salaryFrom=',
      '/?salaryFrom=-1',
      '/?salaryFrom=5000&page=2',
      '/?page=0002',
      '/?page=abc',
    ])('writes nothing on "Знайти" when %s is untouched', async (url) => {
      const user = userEvent.setup();

      renderForm(url);
      const before = window.history.length;

      await user.click(submitButton());
      await new Promise((resolve) => setTimeout(resolve, 200));

      expect(window.history.length).toBe(before);
      expect(search()).toBe(url.slice(1));
    });

    it('keeps focus in the box after Enter applies the salary', async () => {
      const user = userEvent.setup();

      renderForm();
      await user.type(salaryBox(), '7000{Enter}');
      await waitFor(() => expect(search()).toBe('?salaryFrom=7000'));

      expect(salaryBox()).toHaveFocus();
    });

    it('drops the page when the salary changes', async () => {
      const user = userEvent.setup();

      renderForm('/?salaryFrom=5000&page=3');
      await user.clear(salaryBox());
      await user.type(salaryBox(), '7000{Enter}');

      await waitFor(() => expect(search()).toBe('?salaryFrom=7000'));
    });
  });

  describe('Back and Forward', () => {
    it('show the URL’s search text again', async () => {
      const user = userEvent.setup();

      renderForm('/?q=react');
      await user.clear(searchBox());
      await waitFor(() => expect(search()).toBe(''));

      window.history.back();

      await waitFor(() => expect(searchBox()).toHaveValue('react'));

      window.history.forward();

      await waitFor(() => expect(searchBox()).toHaveValue(''));
    });

    it('show the URL’s salary again, dropping what was typed and not applied', async () => {
      const user = userEvent.setup();

      renderForm('/?q=react&salaryFrom=5000');
      await user.clear(salaryBox());
      await user.type(salaryBox(), '9000{Enter}');
      await waitFor(() => expect(search()).toBe('?q=react&salaryFrom=9000'));
      await user.type(salaryBox(), '1');

      window.history.back();

      await waitFor(() => expect(salaryBox()).toHaveValue('5000'));

      window.history.forward();

      await waitFor(() => expect(salaryBox()).toHaveValue('9000'));
    });
  });
});
