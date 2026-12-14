import React, { useRef, useEffect } from 'react';

export const OtpInput = ({
  value = '',
  onChange,
  disabled = false,
  hasError = false,
  length = 6
}) => {
  const inputRefs = useRef([]);

  // Ensure digits array is always length elements
  const digits = Array(length).fill('').map((_, i) => (value && value[i]) || '');

  // Focus the first empty input on mount
  useEffect(() => {
    if (!disabled && inputRefs.current[0]) {
      const firstEmptyIndex = digits.findIndex((d) => !d);
      const targetIndex = firstEmptyIndex === -1 ? length - 1 : firstEmptyIndex;
      inputRefs.current[targetIndex]?.focus();
    }
  }, []);

  const handleChange = (e, index) => {
    const rawVal = e.target.value;
    // Keep only numeric characters
    const numericChar = rawVal.replace(/\D/g, '').slice(-1);

    const newDigits = [...digits];
    newDigits[index] = numericChar;
    const combined = newDigits.join('');
    onChange(combined);

    if (numericChar && index < length - 1) {
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handleKeyDown = (e, index) => {
    if (e.key === 'Backspace') {
      if (!digits[index] && index > 0) {
        // Move to previous box if current is empty
        inputRefs.current[index - 1]?.focus();
        const newDigits = [...digits];
        newDigits[index - 1] = '';
        onChange(newDigits.join(''));
      } else {
        const newDigits = [...digits];
        newDigits[index] = '';
        onChange(newDigits.join(''));
      }
    } else if (e.key === 'ArrowLeft' && index > 0) {
      e.preventDefault();
      inputRefs.current[index - 1]?.focus();
    } else if (e.key === 'ArrowRight' && index < length - 1) {
      e.preventDefault();
      inputRefs.current[index + 1]?.focus();
    }
  };

  const handlePaste = (e) => {
    e.preventDefault();
    const pastedData = e.clipboardData.getData('text/plain');
    const pastedNumbers = pastedData.replace(/\D/g, '').slice(0, length);

    if (!pastedNumbers) return;

    const newDigits = Array(length).fill('');
    for (let i = 0; i < pastedNumbers.length; i++) {
      newDigits[i] = pastedNumbers[i];
    }

    const combined = newDigits.join('');
    onChange(combined);

    // Focus last filled or next empty box
    const focusIndex = Math.min(pastedNumbers.length, length - 1);
    inputRefs.current[focusIndex]?.focus();
  };

  return (
    <div className={`flex items-center justify-center gap-1 xs:gap-1.5 sm:gap-2.5 max-w-full ${hasError ? 'animate-shake' : ''}`}>
      {Array.from({ length }).map((_, index) => (
        <input
          key={index}
          ref={(el) => (inputRefs.current[index] = el)}
          type="text"
          inputMode="numeric"
          pattern="[0-9]*"
          maxLength={1}
          value={digits[index]}
          onChange={(e) => handleChange(e, index)}
          onKeyDown={(e) => handleKeyDown(e, index)}
          onPaste={handlePaste}
          disabled={disabled}
          className={`w-8 h-10 xs:w-10 xs:h-12 sm:w-12 sm:h-14 md:w-13 md:h-15 text-center text-base xs:text-xl sm:text-2xl font-black font-mono rounded-lg xs:rounded-xl sm:rounded-2xl border-2 transition-all duration-150 outline-none select-all ${
            hasError
              ? 'border-red-400 bg-red-50/50 text-red-600 focus:border-red-500 focus:ring-4 focus:ring-red-500/20'
              : digits[index]
              ? 'border-brand-orange bg-blue-50/30 text-gray-900 shadow-sm'
              : 'border-gray-200 bg-gray-50/80 text-gray-900 focus:border-brand-orange focus:bg-white focus:ring-4 focus:ring-brand-orange/20'
          } ${disabled ? 'opacity-60 cursor-not-allowed bg-gray-100' : 'cursor-text hover:border-gray-300'}`}
          aria-label={`Digit ${index + 1} of verification code`}
        />
      ))}
    </div>
  );
};

export default OtpInput;
