const DEFAULT_PAYDAY = 15;

function clampPayday(payday) {
  const value = Number(payday);
  if (!Number.isFinite(value)) {
    return DEFAULT_PAYDAY;
  }
  return Math.min(31, Math.max(1, Math.trunc(value)));
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function startOfDay(date) {
  return new Date(date.getFullYear(), date.getMonth(), date.getDate());
}

function parseLocalDate(input) {
  if (input instanceof Date) {
    return startOfDay(input);
  }

  if (typeof input === "string") {
    const match = input.match(/^(\d{4})-(\d{2})-(\d{2})/);
    if (match) {
      return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]));
    }
  }

  const parsed = new Date(input);
  if (Number.isNaN(parsed.getTime())) {
    return startOfDay(new Date());
  }
  return startOfDay(parsed);
}

function toDateKey(input) {
  const date = parseLocalDate(input);
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}`;
}

function isValidDateKey(value) {
  const match = String(value || "").match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (!match) {
    return false;
  }

  const year = Number(match[1]);
  const month = Number(match[2]);
  const day = Number(match[3]);
  const date = new Date(year, month - 1, day);

  return (
    date.getFullYear() === year &&
    date.getMonth() === month - 1 &&
    date.getDate() === day
  );
}

function addDays(input, amount) {
  const date = parseLocalDate(input);
  date.setDate(date.getDate() + amount);
  return date;
}

function daysInMonth(year, monthIndex) {
  return new Date(year, monthIndex + 1, 0).getDate();
}

function getMonthRef(year, monthIndex, offset) {
  const date = new Date(year, monthIndex + offset, 1);
  return {
    year: date.getFullYear(),
    monthIndex: date.getMonth()
  };
}

function getPaydayDate(year, monthIndex, payday) {
  const day = Math.min(clampPayday(payday), daysInMonth(year, monthIndex));
  return new Date(year, monthIndex, day);
}

function getCurrentCycle(dateInput = new Date(), payday = DEFAULT_PAYDAY) {
  const date = parseLocalDate(dateInput);
  const currentPayday = getPaydayDate(
    date.getFullYear(),
    date.getMonth(),
    payday
  );

  let start;
  let end;

  if (date.getTime() >= currentPayday.getTime()) {
    const nextMonth = getMonthRef(date.getFullYear(), date.getMonth(), 1);
    const nextPayday = getPaydayDate(
      nextMonth.year,
      nextMonth.monthIndex,
      payday
    );

    start = currentPayday;
    end = addDays(nextPayday, -1);
  } else {
    const previousMonth = getMonthRef(date.getFullYear(), date.getMonth(), -1);
    const previousPayday = getPaydayDate(
      previousMonth.year,
      previousMonth.monthIndex,
      payday
    );

    start = previousPayday;
    end = addDays(currentPayday, -1);
  }

  return {
    startDate: toDateKey(start),
    endDate: toDateKey(end)
  };
}

function isDateInCycle(dateInput, cycleStart, cycleEnd) {
  const date = parseLocalDate(dateInput).getTime();
  const start = parseLocalDate(cycleStart).getTime();
  const end = parseLocalDate(cycleEnd).getTime();

  return date >= start && date <= end;
}

function getPreviousCycle(dateInput = new Date(), payday = DEFAULT_PAYDAY) {
  const currentCycle = getCurrentCycle(dateInput, payday);
  return getCurrentCycle(addDays(currentCycle.startDate, -1), payday);
}

function isCycleLastDay(dateInput = new Date(), payday = DEFAULT_PAYDAY) {
  const cycle = getCurrentCycle(dateInput, payday);
  return toDateKey(dateInput) === cycle.endDate;
}

module.exports = {
  addDays,
  clampPayday,
  getCurrentCycle,
  getPreviousCycle,
  isCycleLastDay,
  isDateInCycle,
  isValidDateKey,
  parseLocalDate,
  toDateKey
};
