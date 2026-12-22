import { addCalendarDaysIso, parseIsoDateUtc } from "@/lib/credit/calculations";

export interface CalendarEventInput {
  uid: string;
  title: string;
  dateIso: string;
  description: string;
}

const PAN_OR_AADHAAR_REGEX =
  /(\b[A-Z]{5}[0-9]{4}[A-Z]\b|\b\d{4}[\s-]?\d{4}[\s-]?\d{4}\b)/gi;

function escapeIcsText(text: string): string {
  const sanitized = text.replace(PAN_OR_AADHAAR_REGEX, "[REDACTED]");
  return sanitized
    .replace(/\\/g, "\\\\")
    .replace(/\r?\n/g, "\\n")
    .replace(/;/g, "\\;")
    .replace(/,/g, "\\,");
}

function toIcsDateValue(isoDate: string): string {
  return isoDate.replace(/-/g, "");
}

function formatUtcTimestamp(date: Date = new Date()): string {
  const iso = date.toISOString();
  return (
    iso.slice(0, 4) +
    iso.slice(5, 7) +
    iso.slice(8, 10) +
    "T" +
    iso.slice(11, 13) +
    iso.slice(14, 16) +
    iso.slice(17, 19) +
    "Z"
  );
}

/**
 * Generate a valid RFC 5545 all-day .ics calendar reminder string.
 * Pure TypeScript with zero DOM or browser APIs so it can be unit tested directly.
 */
export function buildCalendarEventIcs(
  input: CalendarEventInput,
  now: Date = new Date(),
): string | null {
  const startDate = parseIsoDateUtc(input.dateIso);
  if (!startDate) return null;

  const endIso = addCalendarDaysIso(input.dateIso, 1);
  if (!endIso) return null;

  const safeUid = input.uid.trim().replace(/[^a-zA-Z0-9._@-]/g, "-") || "scoreloop-event";
  const lines = [
    "BEGIN:VCALENDAR",
    "VERSION:2.0",
    "PRODID:-//ScoreLoop//Credit Action Reminder//EN",
    "CALSCALE:GREGORIAN",
    "METHOD:PUBLISH",
    "BEGIN:VEVENT",
    `UID:${safeUid}@scoreloop.local`,
    `DTSTAMP:${formatUtcTimestamp(now)}`,
    `DTSTART;VALUE=DATE:${toIcsDateValue(input.dateIso)}`,
    `DTEND;VALUE=DATE:${toIcsDateValue(endIso)}`,
    `SUMMARY:${escapeIcsText(input.title.trim())}`,
    `DESCRIPTION:${escapeIcsText(input.description.trim())}`,
    "END:VEVENT",
    "END:VCALENDAR",
  ];

  return `${lines.join("\r\n")}\r\n`;
}
