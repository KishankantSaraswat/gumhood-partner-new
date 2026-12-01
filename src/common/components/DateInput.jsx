import React, { useState, useEffect, useRef } from 'react';
import { Calendar } from 'lucide-react';
import {
    formatIsoToDDMMYYYY,
    parseDDMMYYYYToIso,
    maskDateInput
} from '../utils/dateFormat';

/**
 * Standardized DD/MM/YYYY Date Input
 * Drop-in replacement for <input type="date">:
 *  - Accepts and emits ISO YYYY-MM-DD strings via onChange({ target: { value, name } })
 *  - Always displays & accepts typed dates in DD/MM/YYYY regardless of browser OS locale
 *  - Calendar icon button triggers native picker anchored cleanly below the field
 */
export const DateInput = ({
    value = '',
    onChange,
    min,
    max,
    disabled = false,
    required = false,
    name,
    id,
    placeholder = 'DD/MM/YYYY',
    className = '',
    title,
    'aria-label': ariaLabel
}) => {
    const nativeRef = useRef(null);
    const isoValue = typeof value === 'string' ? value.slice(0, 10) : '';
    const [textValue, setTextValue] = useState(() => formatIsoToDDMMYYYY(isoValue));

    useEffect(() => {
        setTextValue(formatIsoToDDMMYYYY(isoValue));
    }, [isoValue]);

    const emitIso = (nextIso) => {
        if (!onChange) return;
        onChange({ target: { value: nextIso, name } });
    };

    const isWithinBounds = (candidateIso) => {
        if (!candidateIso) return true;
        if (min && candidateIso < String(min).slice(0, 10)) return false;
        if (max && candidateIso > String(max).slice(0, 10)) return false;
        return true;
    };

    const handleTextChange = (e) => {
        const masked = maskDateInput(e.target.value);
        setTextValue(masked);

        if (masked === '') {
            emitIso('');
            return;
        }

        if (masked.length === 10) {
            const parsedIso = parseDDMMYYYYToIso(masked);
            if (parsedIso && isWithinBounds(parsedIso)) {
                emitIso(parsedIso);
            }
        }
    };

    const handleBlur = () => {
        if (!textValue) {
            if (isoValue) emitIso('');
            return;
        }
        const parsedIso = parseDDMMYYYYToIso(textValue);
        if (parsedIso && isWithinBounds(parsedIso)) {
            if (parsedIso !== isoValue) emitIso(parsedIso);
            setTextValue(formatIsoToDDMMYYYY(parsedIso));
        } else {
            setTextValue(formatIsoToDDMMYYYY(isoValue));
        }
    };

    const handleNativeChange = (e) => {
        const nextIso = e.target.value || '';
        setTextValue(formatIsoToDDMMYYYY(nextIso));
        emitIso(nextIso);
    };

    const openNativePicker = () => {
        if (disabled || !nativeRef.current) return;
        if (typeof nativeRef.current.showPicker === 'function') {
            try {
                nativeRef.current.showPicker();
                return;
            } catch (_) {
                // Fallback below for browsers rejecting showPicker()
            }
        }
        nativeRef.current.focus();
        nativeRef.current.click();
    };

    const hasExplicitWidth = /(?:^|\s)(?:!)?w-(?:\S+)/.test(className);
    const hasFullWidth = /\bw-full\b/.test(className);

    return (
        <div className={`relative inline-flex items-center ${hasFullWidth ? 'w-full' : ''}`}>
            <input
                ref={nativeRef}
                type="date"
                value={isoValue}
                min={min}
                max={max}
                disabled={disabled}
                tabIndex={-1}
                aria-hidden="true"
                onChange={handleNativeChange}
                className="absolute inset-0 w-full h-full opacity-0 pointer-events-none"
            />
            <input
                id={id}
                name={name}
                type="text"
                inputMode="numeric"
                maxLength={10}
                value={textValue}
                onChange={handleTextChange}
                onBlur={handleBlur}
                disabled={disabled}
                required={required}
                placeholder={placeholder}
                title={title}
                aria-label={ariaLabel || placeholder}
                className={`${className} ${hasExplicitWidth ? '' : 'w-[116px]'} tabular-nums pr-7`}
            />
            <button
                type="button"
                tabIndex={-1}
                disabled={disabled}
                onClick={openNativePicker}
                title="Select date"
                aria-label="Open calendar picker"
                className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600 dark:hover:text-slate-200 disabled:opacity-40 cursor-pointer"
            >
                <Calendar className="w-3.5 h-3.5" />
            </button>
        </div>
    );
};

export default DateInput;
