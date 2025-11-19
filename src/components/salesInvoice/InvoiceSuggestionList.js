import { Loader } from "lucide-react";
import React, { useEffect, useRef } from "react";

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

  useEffect(() => {
    if (rowRefs.current[selectedSuggestionIndex]) {
      rowRefs.current[selectedSuggestionIndex].scrollIntoView({
        behavior: "smooth",
        block: "nearest",
      });
    }
  }, [selectedSuggestionIndex]);

  // Keyboard navigation effect
  useEffect(() => {
    const handleKeyDown = (e) => {
      // Only handle keyboard events when suggestions are visible and we have suggestions
      if (!showSuggestions || suggestions.length === 0) return;

      // Check if the active element is related to the code input field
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
          prevIndex < suggestions.length - 1 ? prevIndex + 1 : 0
        );
      } else if (e.key === "ArrowUp") {
        e.preventDefault();
        e.stopPropagation();
        setSelectedSuggestionIndex((prevIndex) =>
          prevIndex > 0 ? prevIndex - 1 : suggestions.length - 1
        );
      } else if (e.key === "Enter") {
        e.preventDefault();
        e.stopPropagation();
        if (
          selectedSuggestionIndex >= 0 &&
          selectedSuggestionIndex < suggestions.length
        ) {
          selectCodeSuggestion(
            activeSuggestionRowId,
            suggestions[selectedSuggestionIndex]
          );
        }
      } else if (e.key === "Escape") {
        e.preventDefault();
        e.stopPropagation();
        // Hide suggestions on Escape
        setSelectedSuggestionIndex(-1);
      }
    };

    // Add event listener with capture phase to intercept events early
    document.addEventListener("keydown", handleKeyDown, true);

    return () => {
      document.removeEventListener("keydown", handleKeyDown, true);
    };
  }, [
    suggestions,
    selectedSuggestionIndex,
    setSelectedSuggestionIndex,
    selectCodeSuggestion,
    activeSuggestionRowId,
    showSuggestions,
  ]);

  // Focus management
  useEffect(() => {
    if (
      showSuggestions &&
      suggestions.length > 0 &&
      suggestionListRef.current
    ) {
      // Set tabIndex to make it focusable
      suggestionListRef.current.tabIndex = -1;
    }
  }, [showSuggestions, suggestions.length]);

  if (!showSuggestions) {
    return null;
  }

  return (
    <div
      ref={suggestionListRef}
      className="absolute left-10 right-0 bg-white border border-gray-300 max-h-60 overflow-y-auto text-sm shadow-lg rounded-md rounded-t-none z-20 max-w-[calc(100vw-15vw)]"
    >
      {loading ? (
        <div className="flex flex-col items-center justify-center py-3">
          <Loader className="animate-spin h-8 w-8 text-gray-500 mb-3 " />
          <p className="text-sm text-gray-500">Loading Products ...</p>
        </div>
      ) : suggestions.length > 0 ? (
        <div className="rounded-md rounded-t-none overflow-x-auto relative">
          <table className="w-full table-auto" style={{ minWidth: "600px" }}>
            <thead className="bg-gray-200">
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
              {suggestions.map((suggestion, index) => (
                <tr
                  ref={(el) => (rowRefs.current[index] = el)}
                  key={suggestion.Code}
                  className={`cursor-pointer transition-colors ${
                    selectedSuggestionIndex === index
                      ? "bg-blue-200"
                      : "hover:bg-blue-100"
                  }`}
                  onMouseDown={(e) => {
                    e.preventDefault();
                    e.stopPropagation();
                    selectCodeSuggestion(activeSuggestionRowId, suggestion);
                  }}
                  onMouseEnter={() => setSelectedSuggestionIndex(index)}
                  onMouseLeave={() => {
                    // Only clear selection if not navigating with keyboard
                    const activeElement = document.activeElement;
                    const isCodeInput =
                      activeElement &&
                      activeElement.closest('[data-field="code"]');
                    if (!isCodeInput) {
                      setSelectedSuggestionIndex(-1);
                    }
                  }}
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
                  <td className="px-3 py-2 text-sm text-gray-600">
                    {suggestion.Unit}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-600">
                    {suggestion.Category}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-600">
                    {suggestion.Ttl_Stk}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-600">
                    {suggestion.Br_Stk}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-600">
                    {suggestion.Group}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-600">
                    {suggestion.sgroup}
                  </td>
                  <td className="px-3 py-2 text-sm text-gray-600">
                    {suggestion.SelPrice}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      ) : (
        <div className="px-3 py-2 text-gray-500">No suggestions found</div>
      )}
    </div>
  );
};

export default InvoiceSuggestionList;
