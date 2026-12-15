const POSITIVE_INTEGER = /^[1-9]\d*$/;

function parseVacancyId(raw: string | undefined): number | null {
  if (!raw || !POSITIVE_INTEGER.test(raw)) {
    return null;
  }

  const id = Number(raw);

  return Number.isSafeInteger(id) ? id : null;
}

export { parseVacancyId };
