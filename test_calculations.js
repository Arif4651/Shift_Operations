import fs from 'fs';
import Papa from 'papaparse';
import { format } from 'date-fns';

const csvPath = './public/shift_data.csv';
const csvText = fs.readFileSync(csvPath, 'utf8');

const result = Papa.parse(csvText, {
  header: true,
  skipEmptyLines: true,
  transformHeader: (header) => header.trim(),
});

const rows = result.data;

function tryParseDate(dateStr) {
  if (!dateStr || dateStr === 'invalid-time') return null;
  const d = new Date(dateStr);
  return isNaN(d.getTime()) ? null : d;
}

function tryParseDayDate(dateStr) {
  if (!dateStr) return null;
  const mdyMatch = dateStr.match(/^(\d{1,2})\/(\d{1,2})\/(\d{4})$/);
  if (mdyMatch) {
    const [, month, day, year] = mdyMatch;
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  }
  const isoMatch = dateStr.match(/^(\d{4})-(\d{2})-(\d{2})$/);
  if (isoMatch) {
    const [, year, month, day] = isoMatch;
    return new Date(parseInt(year), parseInt(month) - 1, parseInt(day));
  }
  return null;
}

function validateShiftRecord(record, index) {
  const startRaw = record.START?.trim() || '';
  const endRaw = record.END?.trim() || '';
  const parsedStart = tryParseDate(startRaw);
  const parsedEnd = tryParseDate(endRaw);
  const dayDateRaw = record.DAY_DATE?.trim() || '';
  const parsedDate = tryParseDayDate(dayDateRaw);

  const base = {
    id: `shift-${index + 1}`,
    dayDate: dayDateRaw,
    parsedDate,
    start: startRaw,
    end: endRaw,
    parsedStart,
    parsedEnd,
    reportedHours: parseFloat(record.HOURS) || 0,
    reason: record.REASON?.trim() || 'Uncategorized',
  };

  if (!startRaw || !endRaw) {
    const calculatedHours = base.reportedHours > 0 ? base.reportedHours : null;
    return { ...base, calculatedHours, isValid: calculatedHours !== null, qualityStatus: 'Missing Timestamp' };
  }

  if (!parsedStart || !parsedEnd) {
    const calculatedHours = base.reportedHours > 0 ? base.reportedHours : null;
    return { ...base, calculatedHours, isValid: calculatedHours !== null, qualityStatus: 'Invalid Timestamp' };
  }

  const calculatedHours = (parsedEnd.getTime() - parsedStart.getTime()) / (1000 * 60 * 60);

  if (calculatedHours <= 0) {
    return { ...base, calculatedHours, isValid: false, qualityStatus: 'Negative Duration' };
  }

  if (calculatedHours > 12) {
    return { ...base, calculatedHours, isValid: false, qualityStatus: 'Suspicious Duration' };
  }

  if (Math.abs(calculatedHours - base.reportedHours) > 0.25) {
    return { ...base, calculatedHours, isValid: true, qualityStatus: 'Duration Mismatch' };
  }

  const isMalformedDate = dayDateRaw !== '' && parsedDate === null;
  if (isMalformedDate) {
    return { ...base, calculatedHours, isValid: true, qualityStatus: 'Malformed Date' };
  }

  return { ...base, calculatedHours, isValid: true, qualityStatus: 'Valid' };
}

function validateAllRecords(records) {
  const seenKeys = new Set();
  return records.map((record, index) => {
    const validated = validateShiftRecord(record, index);
    const key = `${validated.dayDate}|${validated.start}|${validated.end}|${validated.reportedHours}|${validated.reason}`;
    if (seenKeys.has(key)) {
      return { ...validated, isValid: false, qualityStatus: 'Duplicate Record' };
    }
    seenKeys.add(key);
    return validated;
  });
}

const validated = validateAllRecords(rows);

function isNonProductive(reason) {
  return reason === 'Breakdown' || reason === 'Unknown Failure';
}

function findBreakdownStreaks(records) {
  const breakdownRecords = records.filter(
    (r) => isNonProductive(r.reason) && r.isValid
  );

  const dateSet = new Set();
  for (const record of breakdownRecords) {
    const d = record.parsedDate || record.parsedStart;
    if (d) {
      dateSet.add(format(d, 'yyyy-MM-dd'));
    }
  }

  const uniqueDates = [...dateSet].sort();
  if (uniqueDates.length === 0) return [];

  const streaks = [];
  let currentDates = [uniqueDates[0]];

  for (let i = 1; i < uniqueDates.length; i++) {
    const prevDate = new Date(uniqueDates[i - 1]);
    const currDate = new Date(uniqueDates[i]);
    const diffDays = (currDate.getTime() - prevDate.getTime()) / (1000 * 60 * 60 * 24);

    if (diffDays === 1) {
      currentDates.push(uniqueDates[i]);
    } else {
      if (currentDates.length >= 2) {
        streaks.push(buildStreakInfo(currentDates, records));
      }
      currentDates = [uniqueDates[i]];
    }
  }

  if (currentDates.length >= 2) {
    streaks.push(buildStreakInfo(currentDates, records));
  }

  return streaks.sort((a, b) => b.days - a.days);
}

function buildStreakInfo(dates, allRecords) {
  const dateSet = new Set(dates);
  const totalBreakdownHours = allRecords
    .filter((r) => {
      if (!isNonProductive(r.reason) || !r.isValid) return false;
      const d = r.parsedDate || r.parsedStart;
      const recordDate = d ? format(d, 'yyyy-MM-dd') : null;
      return recordDate !== null && dateSet.has(recordDate);
    })
    .reduce((sum, r) => sum + (r.calculatedHours || 0), 0);

  return {
    startDate: dates[0],
    endDate: dates[dates.length - 1],
    days: dates.length,
    totalBreakdownHours: Math.round(totalBreakdownHours * 10) / 10,
    dates,
  };
}

const streaks = findBreakdownStreaks(validated);
console.log('STREAKS:', JSON.stringify(streaks, null, 2));

// Single spikes: dates that are non-productive but not in any streak
const streakDates = new Set(streaks.flatMap(s => s.dates));
const nonProdRecords = validated.filter(r => isNonProductive(r.reason) && r.isValid);
const singleSpikes = {};
nonProdRecords.forEach(r => {
  const d = r.parsedDate || r.parsedStart;
  const dateStr = d ? format(d, 'yyyy-MM-dd') : null;
  if (dateStr && !streakDates.has(dateStr)) {
    singleSpikes[dateStr] = (singleSpikes[dateStr] || 0) + r.calculatedHours;
  }
});
console.log('SINGLE SPIKES:', singleSpikes);
