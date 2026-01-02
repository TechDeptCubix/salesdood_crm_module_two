import React, { useEffect, useRef, useMemo, memo } from "react";
import { Loader } from "lucide-react";

// Memoize individual suggestion rows
const SuggestionRow = memo(({ suggestion, isSelected, onSelect, onHover }) => (
  <tr
    className={`cursor-pointer transition-colors ${
      isSelected ? "bg-blue-200" : "hover:bg-blue-100"
    }`}
    onMouseDown={(e) => {
      e.preventDefault();
      e.stopPropagation();
      onSelect(suggestion);
    }}
    onMouseEnter={onHover}
  >
    <td className="px-3 py-2 text-sm text-gray-800 max-w-sm">
      {suggestion.Code}
    </td>
    <td
      title={suggestion.Description}
      className="px-3 py-2 text-sm text-gray-600 truncate max-w-sm"
    >
      {suggestion.Description}
    </td>
    <td className="px-3 py-2 text-sm text-gray-600">{suggestion.Unit}</td>
    <td className="px-3 py-2 text-sm text-gray-600">{suggestion.Category}</td>
    <td className="px-3 py-2 text-sm text-gray-600">{suggestion.Ttl_Stk}</td>
    <td className="px-3 py-2 text-sm text-gray-600">{suggestion.Br_Stk}</td>
    <td className="px-3 py-2 text-sm text-gray-600">{suggestion.Group}</td>
    <td className="px-3 py-2 text-sm text-gray-600">{suggestion.sgroup}</td>
    <td className="px-3 py-2 text-sm text-gray-600">{suggestion.SelPrice}</td>
  </tr>
));

const InvoiceSuggestionList = ({
  suggestions,
  selectCodeSuggestion,
  selectedSuggestionIndex,
  setSelectedSuggestionIndex,
  activeSuggestionRowId,
  showSuggestions,
  loading,
}) => {
  const rowRefs = useRef([]);
  const suggestionListRef = useRef(null);

  // Limit visible suggestions for better performance
  const visibleSuggestions = useMemo(
    () => suggestions.slice(0, 50),
    [suggestions]
  );
  const optimizedStyles = {
    table: {
      contain: "layout style paint", // CSS containment for better performance
      willChange: "transform", // Hint browser for optimization
    },
    row: {
      contain: "layout paint", // Isolate row rendering
    },
  };
  useEffect(() => {
    if (rowRefs.current[selectedSuggestionIndex]) {
      rowRefs.current[selectedSuggestionIndex].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedSuggestionIndex]);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (!showSuggestions || visibleSuggestions.length === 0) return;

      const activeElement = document.activeElement;
      const isCodeInput =
        activeElement &&
        activeElement.closest('[data-field="code"]') &&
        activeElement.closest(`[data-row-id="${activeSuggestionRowId}"]`);

      if (!isCodeInput) return;

      if (e.key === "ArrowDown") {
        e.preventDefault();
        e.stopPropagation();
        setSelectedSuggestionIndex((prevIndex) =>
          prevIndex < visibleSuggestions.length - 1 ? prevIndex + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        setSelectedSuggestionIndex((prevIndex) =>
          prevIndex > 0 ? prevIndex - 1 : visibleSuggestions.length - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        if (
          selectedSuggestionIndex >= 0 &&
          selectedSuggestionIndex < visibleSuggestions.length
        ) {
          selectCodeSuggestion(
            activeSuggestionRowId,
            visibleSuggestions[selectedSuggestionIndex]
          );
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        setSelectedSuggestionIndex(-1);
      }
    };

    document.addEventListener("keydown", handleKeyDown, true);
    return () => document.removeEventListener("keydown", handleKeyDown, true);
  }, [
    visibleSuggestions,
    selectedSuggestionIndex,
    setSelectedSuggestionIndex,
    selectCodeSuggestion,
    activeSuggestionRowId,
    showSuggestions,
  ]);

  if (!showSuggestions) return null;

  return (
    <div
      ref={suggestionListRef}
      className="absolute left-10 right-0 bg-white border border-gray-300 max-h-60 overflow-y-auto text-sm shadow-lg rounded-md rounded-t-none z-20 max-w-[calc(100vw-15vw)]"
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-3">
          <Loader className="animate-spin h-8 w-8 text-gray-500 mb-3" />
          <p className="text-sm text-gray-500">Loading Products...</p>
        </div>
      ) : visibleSuggestions.length > 0 ? (
        <div className="rounded-md rounded-t-none overflow-x-auto relative">
          <table className="w-full table-auto" style={optimizedStyles.table}>
            <thead className="bg-gray-200 sticky top-0">
              <tr>
                <th className="px-3 py-2 text-left text-xs text-gray-600 max-w-sm">
                  Code
                </th>
                <th className="px-3 py-2 text-left text-xs text-gray-600">
                  Description
                </th>
                <th className="px-3 py-2 text-left text-xs text-gray-600">
                  Unit
                </th>
                <th className="px-3 py-2 text-left text-xs text-gray-600">
                  Category
                </th>
                <th className="px-3 py-2 text-left text-xs text-gray-600">
                  Total Stock
                </th>
                <th className="px-3 py-2 text-left text-xs text-gray-600">
                  Brand Stock
                </th>
                <th className="px-3 py-2 text-left text-xs text-gray-600">
                  Group
                </th>
                <th className="px-3 py-2 text-left text-xs text-gray-600">
                  Sub Group
                </th>
                <th className="px-3 py-2 text-left text-xs text-gray-600">
                  Price
                </th>
              </tr>
            </thead>
            <tbody>
              {visibleSuggestions.map((suggestion, index) => (
                <SuggestionRow
                  key={suggestion.Code}
                  ref={(el) => (rowRefs.current[index] = el)}
                  suggestion={suggestion}
                  isSelected={selectedSuggestionIndex === index}
                  onSelect={(suggestion) =>
                    selectCodeSuggestion(activeSuggestionRowId, suggestion)
                  }
                  onHover={() => setSelectedSuggestionIndex(index)}
                />
              ))}
            </tbody>
          </table>
          {suggestions.length > 50 && (
            <div className="px-3 py-2 text-xs text-gray-500 bg-gray-50 border-t">
              Showing 50 of {suggestions.length} results. Refine your search for
              more specific results.
            </div>
          )}
        </div>
      ) : (
        <div className="px-3 py-2 text-gray-500">No suggestions found</div>
      )}
    </div>
  );
};

export default memo(InvoiceSuggestionList);
