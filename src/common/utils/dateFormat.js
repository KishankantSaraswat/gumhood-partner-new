/**
 * Shared Date Formatting & Parsing Utilities
 * Enforces standardized DD/MM/YYYY UI display and input conversion across the app.
 */

const PURE_ISO_DATE_RE = /^(\d{4})-(\d{2})-(\d{2})$/;
const DMY_RE = /^(\d{2})\/(\d{2})\/(\d{4})$/;

const pad2 = (n) => String(n).padStart(2, '0');

const parseValidDate = (val) => {
    if (val === undefined || val === null || val === '') return null;
    if (val instanceof Date) {
        return Number.isNaN(val.getTime()) ? null : val;
    }
    const str = String(val).trim();
    if (!str) return null;

    const pureMatch = str.match(PURE_ISO_DATE_RE);
    if (pureMatch) {
        const y = Number(pureMatch[1]);
        const m = Number(pureMatch[2]);
        const d = Number(pureMatch[3]);
        const localDate = new Date(y, m - 1, d);
        if (
            localDate.getFullYear() === y &&
            localDate.getMonth() === m - 1 &&
            localDate.getDate() === d
        ) {
            return localDate;
        }
        return null;
    }

    const dmyMatch = str.match(DMY_RE);
    if (dmyMatch) {
        const d = Number(dmyMatch[1]);
        const m = Number(dmyMatch[2]);
        const y = Number(dmyMatch[3]);
        const localDate = new Date(y, m - 1, d);
        if (
            localDate.getFullYear() === y &&
            localDate.getMonth() === m - 1 &&
            localDate.getDate() === d
        ) {
            return localDate;
        }
        return null;
    }

    const parsed = new Date(str);
    return Number.isNaN(parsed.getTime()) ? null : parsed;
};

/**
 * Format a date string / Date / timestamp into DD/MM/YYYY
 */
export const formatDateDDMMYYYY = (val, fallback = '—') => {
    if (val === undefined || val === null || val === '') return fallback;

    if (typeof val === 'string') {
        const trimmed = val.trim();
        const pureMatch = trimmed.match(PURE_ISO_DATE_RE);
        if (pureMatch) {
            return `${pureMatch[3]}/${pureMatch[2]}/${pureMatch[1]}`;
        }
    }

    const d = parseValidDate(val);
    if (!d) return fallback;
    return `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
};

/**
 * Format a datetime string / Date into DD/MM/YYYY, hh:mm am/pm
 */
export const formatDateTimeDDMMYYYY = (val, fallback = '—') => {
    const d = parseValidDate(val);
    if (!d) return fallback;

    const datePart = `${pad2(d.getDate())}/${pad2(d.getMonth() + 1)}/${d.getFullYear()}`;
    const timePart = d.toLocaleTimeString('en-GB', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });
    return `${datePart}, ${timePart}`;
};

/**
 * Format YYYY-MM-DD (or valid date string) for text input display (returns '' on empty/invalid)
 */
export const formatIsoToDDMMYYYY = (isoStr) => {
    if (!isoStr) return '';
    return formatDateDDMMYYYY(isoStr, '');
};

/**
 * Parse DD/MM/YYYY user input into YYYY-MM-DD, validating real calendar bounds (returns null if invalid)
 */
export const parseDDMMYYYYToIso = (displayStr) => {
    if (!displayStr || typeof displayStr !== 'string') return null;
    const match = displayStr.trim().match(DMY_RE);
    if (!match) return null;

    const day = Number(match[1]);
    const month = Number(match[2]);
    const year = Number(match[3]);

    if (month < 1 || month > 12 || day < 1 || day > 31 || year < 1900 || year > 2199) {
        return null;
    }

    const candidate = new Date(year, month - 1, day);
    if (
        candidate.getFullYear() !== year ||
        candidate.getMonth() !== month - 1 ||
        candidate.getDate() !== day
    ) {
        return null;
    }

    return `${year}-${pad2(month)}-${pad2(day)}`;
};

/**
 * Live numeric mask forcing DD/MM/YYYY slashes as user types
 */
export const maskDateInput = (raw = '') => {
    const digits = String(raw).replace(/\D/g, '').slice(0, 8);
    if (digits.length <= 2) return digits;
    if (digits.length <= 4) return `${digits.slice(0, 2)}/${digits.slice(2)}`;
    return `${digits.slice(0, 2)}/${digits.slice(2, 4)}/${digits.slice(4)}`;
};
