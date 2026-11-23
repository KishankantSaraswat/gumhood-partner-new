import React, { useRef, useEffect } from 'react';

/**
 * Reusable 6-digit (or custom length) Segmented OTP Input component
 * Features:
 * - Separate rounded square boxes
 * - Automatic focus advance on typing
 * - Backspace jumps back to previous box
 * - Full clipboard paste support (auto-fills all boxes)
 * - Arrow key navigation (Left / Right)
 * - Numeric only filtering
 */
export function OtpInput({
    length = 6,
    value = '',
    onChange,
    disabled = false,
    autoFocus = true,
    className = ''
}) {
    const inputRefs = useRef([]);

    // Split incoming string value into array of length characters
    const digits = Array.from({ length }, (_, i) => value[i] || '');

    useEffect(() => {
        if (autoFocus && inputRefs.current[0] && !disabled) {
            inputRefs.current[0].focus();
        }
    }, [autoFocus, disabled]);

    const focusInput = (index) => {
        const clampedIndex = Math.max(0, Math.min(index, length - 1));
        inputRefs.current[clampedIndex]?.focus();
        inputRefs.current[clampedIndex]?.select();
    };

    const handleChange = (e, index) => {
        const char = e.target.value.replace(/\D/g, '');
        if (!char) {
            // Emptied
            const newDigits = [...digits];
            newDigits[index] = '';
            onChange(newDigits.join(''));
            return;
        }

        // Take only the last character typed
        const singleChar = char.slice(-1);
        const newDigits = [...digits];
        newDigits[index] = singleChar;
        const newOtp = newDigits.join('');
        onChange(newOtp);

        // Move to next box
        if (singleChar && index < length - 1) {
            focusInput(index + 1);
        }
    };

    const handleKeyDown = (e, index) => {
        if (e.key === 'Backspace') {
            if (!digits[index] && index > 0) {
                // If current box is already empty, go back and clear previous
                e.preventDefault();
                const newDigits = [...digits];
                newDigits[index - 1] = '';
                onChange(newDigits.join(''));
                focusInput(index - 1);
            }
        } else if (e.key === 'ArrowLeft' && index > 0) {
            e.preventDefault();
            focusInput(index - 1);
        } else if (e.key === 'ArrowRight' && index < length - 1) {
            e.preventDefault();
            focusInput(index + 1);
        }
    };

    const handlePaste = (e) => {
        e.preventDefault();
        const pastedData = e.clipboardData.getData('text/plain').replace(/\D/g, '').slice(0, length);
        if (!pastedData) return;

        onChange(pastedData);
        // Focus the last filled box or next empty box
        const targetFocusIndex = Math.min(pastedData.length, length - 1);
        focusInput(targetFocusIndex);
    };

    return (
        <div className={`flex items-center justify-between gap-2 sm:gap-2.5 w-full ${className}`}>
            {Array.from({ length }).map((_, index) => {
                const isFilled = Boolean(digits[index]);
                return (
                    <input
                        key={index}
                        ref={(el) => (inputRefs.current[index] = el)}
                        type="text"
                        inputMode="numeric"
                        autoComplete="one-time-code"
                        maxLength={1}
                        value={digits[index]}
                        onChange={(e) => handleChange(e, index)}
                        onKeyDown={(e) => handleKeyDown(e, index)}
                        onPaste={handlePaste}
                        disabled={disabled}
                        className={`w-11 h-12 sm:w-12 sm:h-13 text-center text-lg sm:text-xl font-black rounded-2xl border transition-all duration-150 outline-none select-none !bg-white !text-slate-900 ${
                            disabled
                                ? '!bg-slate-50 border-slate-200 !text-slate-400 cursor-not-allowed'
                                : isFilled
                                    ? 'border-amber-500 shadow-sm ring-2 ring-amber-500/25'
                                    : 'border-slate-200 hover:border-slate-300'
                        } focus:border-amber-500 focus:ring-3 focus:ring-amber-500/30`}
                    />
                );
            })}
        </div>
    );
}

export default OtpInput;

