import type { QueryStatus } from '@tanstack/react-query';
import { describe, expect, it } from 'vitest';

import { API_ERROR, ApiError } from '@/api/client/ApiError';
import { vacancyFixture } from '@/test/vacancyFixture';

import { toVacancyDetailState, VACANCY_DETAIL_STATUS } from '.';

const vacancy = vacancyFixture(1);
const NOT_FOUND = new ApiError(404, API_ERROR.NOT_FOUND);
const SERVER_ERROR = new ApiError(500, API_ERROR.SERVER);
const CLIENT_ERROR = new ApiError(400, API_ERROR.CLIENT);
const NETWORK_FAILURE = new TypeError('Failed to fetch');

describe('toVacancyDetailState', () => {
  it.each<[string, QueryStatus, Error | null, string]>([
    ['pending, no error', 'pending', null, VACANCY_DETAIL_STATUS.LOADING],
    ['error, a 404', 'error', NOT_FOUND, VACANCY_DETAIL_STATUS.NOT_FOUND],
    ['error, a 5xx', 'error', SERVER_ERROR, VACANCY_DETAIL_STATUS.ERROR],
    ['error, another 4xx', 'error', CLIENT_ERROR, VACANCY_DETAIL_STATUS.ERROR],
    ['error, a network failure', 'error', NETWORK_FAILURE, VACANCY_DETAIL_STATUS.ERROR],
  ])('without data (%s) is %s', (_name, status, error, expected) => {
    expect(
      toVacancyDetailState({ status, data: undefined, error, isPlaceholderData: false }),
    ).toEqual({
      status: expected,
      vacancy: null,
      isPlaceholderData: false,
    });
  });

  it.each<[string, QueryStatus, Error | null, boolean]>([
    ['the answer', 'success', null, false],
    ['the list copy while pending', 'success', null, true],
    ['a cached answer after a failed refetch', 'error', SERVER_ERROR, false],
    ['a cached answer after a 404 refetch', 'error', NOT_FOUND, false],
  ])('with data (%s) is ready, whatever the status', (_name, status, error, isPlaceholderData) => {
    expect(toVacancyDetailState({ status, data: vacancy, error, isPlaceholderData })).toEqual({
      status: VACANCY_DETAIL_STATUS.READY,
      vacancy,
      isPlaceholderData,
    });
  });

  it('refuses a success that has no data, rather than guessing a state', () => {
    expect(() =>
      toVacancyDetailState({
        status: 'success',
        data: undefined,
        error: null,
        isPlaceholderData: false,
      }),
    ).toThrow('no data');
  });
});
