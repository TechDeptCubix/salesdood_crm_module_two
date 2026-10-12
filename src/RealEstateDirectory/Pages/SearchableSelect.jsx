import React, { useState, useRef, useEffect, useMemo } from "react";
import { Search, ChevronDown, X } from "lucide-react";

const SearchableSelect = ({
  options = [],
  value = "",
  onChange,
  placeholder = "Type to search...",
  labelKey = "label",
  valueKey = "value",
  secondaryLabel,
  className = "",
  disabled = false,
  multiple = false,
}) => {
  const [inputValue, setInputValue] = useState("");
  const [showDropdown, setShowDropdown] = useState(false);
  const [highlightedIndex, setHighlightedIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const inputRef = useRef(null);

  const selectedValues = multiple ? (Array.isArray(value) ? value : []) : [];

  useEffect(() => {
    if (!multiple && value && options.length > 0) {
      const found = options.find((o) => o[valueKey] === value);
      if (found) setInputValue(found[labelKey]);
    }
  }, [value, options, valueKey, labelKey, multiple]);

  useEffect(() => {
    const handleClickOutside = (e) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setShowDropdown(false);
        if (!multiple && value && options.length > 0) {
          setInputValue(
            (options.find((o) => o[valueKey] === value) || {})[labelKey] || ""
          );
        } else {
          setInputValue("");
        }
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [value, options, valueKey, labelKey, multiple]);

  const filteredOptions = useMemo(() => {
    const q = inputValue.toLowerCase().trim();
    if (!q) return options;
    return options.filter(
      (o) =>
        o[labelKey].toLowerCase().includes(q) ||
        (o.secondaryLabel && o.secondaryLabel.toLowerCase().includes(q)) ||
        o[valueKey].toLowerCase().includes(q)
    );
  }, [inputValue, options, labelKey, valueKey]);

  const isSelected = (optVal) => {
    if (multiple) return selectedValues.includes(optVal);
    return optVal === value;
  };

  const handleSelect = (option) => {
    if (option.disabled) return;
    if (multiple) {
      const next = selectedValues.includes(option[valueKey])
        ? selectedValues.filter((v) => v !== option[valueKey])
        : [...selectedValues, option[valueKey]];
      onChange(next, option);
      setInputValue("");
    } else {
      setInputValue(option[labelKey]);
      onChange(option[valueKey], option);
      setShowDropdown(false);
    }
    setHighlightedIndex(-1);
  };

  const handleRemoveTag = (val, e) => {
    e.stopPropagation();
    if (disabled) return;
    onChange(selectedValues.filter((v) => v !== val));
  };

  const handleClear = (e) => {
    e.stopPropagation();
    setInputValue("");
    onChange(multiple ? [] : "", null);
    setHighlightedIndex(-1);
  };

  const handleKeyDown = (e) => {
    if (!showDropdown) {
      if (e.key === "ArrowDown" || e.key === "Enter") {
        setShowDropdown(true);
        return;
      }
      return;
    }

    switch (e.key) {
      case "ArrowDown":
        e.preventDefault();
        setHighlightedIndex((prev) =>
          Math.min(prev + 1, filteredOptions.length - 1)
        );
        break;
      case "ArrowUp":
        e.preventDefault();
        setHighlightedIndex((prev) => Math.max(prev - 1, 0));
        break;
      case "Enter":
        e.preventDefault();
        if (highlightedIndex >= 0 && highlightedIndex < filteredOptions.length) {
          handleSelect(filteredOptions[highlightedIndex]);
        }
        break;
      case "Escape":
        setShowDropdown(false);
        break;
      default:
        break;
    }
  };

  const hasValue = multiple ? selectedValues.length > 0 : !!value;

  return (
    <div ref={wrapperRef} className={`relative ${className}`}>
      {multiple && selectedValues.length > 0 && (
        <div className="flex flex-wrap gap-1 mb-1.5">
          {selectedValues.map((val) => {
            const opt = options.find((o) => o[valueKey] === val);
            const label = opt ? opt[labelKey] : val;
            return (
              <span
                key={val}
                className="inline-flex items-center gap-1 px-2 py-0.5 bg-indigo-50 text-indigo-700 rounded-full text-xs font-semibold border border-indigo-200"
              >
                {opt?.image && (
                  <img src={opt.image} alt={label} className="w-4 h-4 rounded-full object-cover border border-indigo-200" />
                )}
                {label}
                {!disabled && (
                  <button
                    type="button"
                    onClick={(e) => handleRemoveTag(val, e)}
                    className="hover:text-indigo-900"
                  >
                    <X size={10} />
                  </button>
                )}
              </span>
            );
          })}
        </div>
      )}
      <div className="relative">
        <Search
          size={14}
          className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400"
        />
        <input
          ref={inputRef}
          type="text"
          value={inputValue}
          onChange={(e) => {
            setInputValue(e.target.value);
            setShowDropdown(true);
            setHighlightedIndex(-1);
          }}
          onFocus={() => setShowDropdown(true)}
          onKeyDown={handleKeyDown}
          placeholder={
            multiple && selectedValues.length > 0
              ? `${selectedValues.length} selected...`
              : placeholder
          }
          disabled={disabled}
          className="w-full pl-9 pr-9 py-2 bg-slate-50 border border-slate-200 rounded-lg text-sm font-semibold text-slate-700 placeholder:text-slate-400 placeholder:font-normal focus:outline-none focus:ring-2 focus:ring-indigo-500 disabled:opacity-50 disabled:cursor-not-allowed"
        />
        {hasValue && !disabled && (
          <button
            type="button"
            onClick={handleClear}
            className="absolute right-8 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600"
          >
            <X size={12} />
          </button>
        )}
        <ChevronDown
          size={14}
          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none"
        />
      </div>

      {showDropdown && (
        <ul className="absolute z-50 w-full mt-1 bg-white border border-slate-200 rounded-lg max-h-56 overflow-y-auto shadow-xl">
          {filteredOptions.length === 0 ? (
            <li className="px-4 py-3 text-sm text-slate-400">
              No results found
            </li>
          ) : (
            filteredOptions.map((option, idx) => {
              const selected = isSelected(option[valueKey]);
              return (
                <li
                  key={option[valueKey] || idx}
                  onMouseDown={() => handleSelect(option)}
                  onMouseEnter={() => setHighlightedIndex(idx)}
                  className={`px-4 py-2.5 text-sm flex items-center gap-3 transition-colors
                    ${option.disabled ? "cursor-not-allowed opacity-60" : "cursor-pointer"}
                    ${idx === highlightedIndex && !option.disabled ? "bg-indigo-50 text-indigo-700" : "hover:bg-slate-50"}
                    ${selected ? "bg-indigo-50 font-bold text-indigo-700" : ""}
                  `}
                >
                  {multiple && (
                    <span
                      className={`w-4 h-4 rounded border flex-shrink-0 flex items-center justify-center ${
                        selected
                          ? "bg-indigo-600 border-indigo-600 text-white"
                          : "border-slate-300"
                      }`}
                    >
                      {selected && (
                        <svg
                          width="10"
                          height="8"
                          viewBox="0 0 10 8"
                          fill="none"
                        >
                          <path
                            d="M1 4L3.5 6.5L9 1"
                            stroke="currentColor"
                            strokeWidth="2"
                            strokeLinecap="round"
                            strokeLinejoin="round"
                          />
                        </svg>
                      )}
                    </span>
                  )}
                  {option.image ? (
                    <img
                      src={option.image}
                      alt={option[labelKey]}
                      className="w-7 h-7 rounded-full object-cover border border-slate-200 flex-shrink-0"
                    />
                  ) : (
                    <div className="w-7 h-7 rounded-full bg-gradient-to-br from-indigo-100 to-violet-100 flex items-center justify-center text-indigo-600 font-bold text-xs flex-shrink-0">
                      {option[labelKey]
                        .split(" ")
                        .map((w) => w[0])
                        .join("")
                        .slice(0, 2)
                        .toUpperCase()}
                    </div>
                  )}
                  <div className="min-w-0 flex-1">
                    <div className="font-semibold text-slate-700 truncate">
                      {option[labelKey]}
                    </div>
                    {secondaryLabel && option.secondaryLabel && (
                      <div className="text-xs text-slate-400 truncate">
                        {option.secondaryLabel}
                      </div>
                    )}
                  </div>
                  {option.badge && (
                    <span
                      className={`text-[10px] font-bold px-2 py-0.5 rounded-full flex-shrink-0 ${
                        option.badge.className ||
                        "bg-slate-100 text-slate-500"
                      }`}
                    >
                      {option.badge.label}
                    </span>
                  )}
                  {!multiple && selected && (
                    <span className="text-indigo-500 text-xs font-bold flex-shrink-0">
                      Selected
                    </span>
                  )}
                </li>
              );
            })
          )}
        </ul>
      )}
    </div>
  );
};

export default SearchableSelect;
