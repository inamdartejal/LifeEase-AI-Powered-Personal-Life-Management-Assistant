const MS_PER_DAY = 24 * 60 * 60 * 1000;

const parseDateSafe = (value) => {
  if (!value) return null;
  if (value instanceof Date) {
    return Number.isNaN(value.getTime()) ? null : value;
  }
  const str = String(value).trim();
  if (!str) return null;

  // Handle DD/MM/YYYY or DD-MM-YYYY common in Indian documents
  const dmy = str.match(/^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/);
  if (dmy) {
    const day = Number(dmy[1]);
    const month = Number(dmy[2]);
    const year = Number(dmy[3]);
    if (month >= 1 && month <= 12 && day >= 1 && day <= 31) {
      const d = new Date(Date.UTC(year, month - 1, day, 12, 0, 0));
      if (d.getUTCFullYear() === year && d.getUTCMonth() === month - 1) {
        return d;
      }
    }
  }

  const parsed = new Date(str);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const startOfDayUtc = (date = new Date()) =>
  new Date(Date.UTC(date.getUTCFullYear(), date.getUTCMonth(), date.getUTCDate()));

const daysUntil = (targetDate, now = new Date()) => {
  const d = parseDateSafe(targetDate);
  if (!d) return null;
  return Math.round((startOfDayUtc(d) - startOfDayUtc(now)) / MS_PER_DAY);
};

const normalizeIntervals = (intervals) => {
  if (!Array.isArray(intervals)) return [30, 7, 1];
  const cleaned = [
    ...new Set(
      intervals
        .map((n) => Number.parseInt(n, 10))
        .filter((n) => Number.isFinite(n) && n >= 0 && n <= 365)
    ),
  ].sort((a, b) => b - a);
  return cleaned.length > 0 ? cleaned : [30, 7, 1];
};

const addRecurrence = (date, recurring) => {
  const next = new Date(date.getTime());
  if (recurring === 'monthly') next.setUTCMonth(next.getUTCMonth() + 1);
  else if (recurring === 'quarterly') next.setUTCMonth(next.getUTCMonth() + 3);
  else if (recurring === 'yearly') next.setUTCFullYear(next.getUTCFullYear() + 1);
  else return null;
  return next;
};

const computeReminderStatus = (reminderDate, completed, now = new Date()) => {
  if (completed) return 'completed';
  const remaining = daysUntil(reminderDate, now);
  if (remaining === null) return 'upcoming';
  if (remaining < 0) return 'overdue';
  if (remaining === 0) return 'due';
  return 'upcoming';
};

module.exports = {
  MS_PER_DAY,
  parseDateSafe,
  startOfDayUtc,
  daysUntil,
  normalizeIntervals,
  addRecurrence,
  computeReminderStatus,
};
