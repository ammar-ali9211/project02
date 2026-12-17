// All festival times are Pakistan time (UTC+05:00) with one-minute precision.
// The frontend sends wall-clock strings like "2026-12-20T10:30" and they are
// stored as the matching instant.

export const parsePakistanDateTime = (value) => {
  if (!value || typeof value !== "string") {
    return null;
  }
  const match = value.trim().match(/^(\d{4})-(\d{2})-(\d{2})T(\d{2}):(\d{2})$/);
  if (!match) {
    return null;
  }
  const date = new Date(`${value.trim()}:00+05:00`);
  return Number.isNaN(date.getTime()) ? null : date;
};

export const festivalStartInstant = (firstDate) => {
  if (!firstDate) {
    return null;
  }
  const datePart = new Date(firstDate).toISOString().slice(0, 10);
  return new Date(`${datePart}T00:00:00+05:00`);
};

export const addDaysToDateString = (dateString, days) => {
  const date = new Date(`${dateString}T00:00:00Z`);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
};
