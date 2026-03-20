import { differenceInDays, format, addDays, startOfWeek, getISOWeek, getYear } from 'date-fns';

export { differenceInDays, format, addDays, startOfWeek, getISOWeek, getYear };

export const getDateOnly = (date) => {
  const d = new Date(date);
  d.setHours(0, 0, 0, 0);
  return d;
};

export const getDaysUntil = (targetDate) => {
  return differenceInDays(new Date(targetDate), new Date());
};
