import axios from "axios";
import React, { useEffect, useRef, useState } from "react";
import { INVENTORY_BASE_URL, companyCode } from "../../databaseName";

const PartsGrid = ({ parts, setParts, setPartsTotal, isAssembly }) => {
  const [suggestions, setSuggestions] = useState([]);
  const [activeRowIndex, setActiveRowIndex] = useState(null);
  const [searchResultData, setSearchResultData] = useState(null);

  const handlePartChange = (index, field, value) => {
    searchResult(value);
    const newParts = [...parts];
    newParts[index][field] = value;
    setParts(newParts);

    if (field === "item") {
      setActiveRowIndex(index);
      const filtered = partsSuggestions.filter((part) =>
        part.name.toLowerCase().includes(value.toLowerCase())
      );
      setSuggestions(filtered);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    console.log("suggestion clicked:", suggestion);
    const updatedParts = [...parts];
    updatedParts[activeRowIndex] = {
      isHidden: false,
      item: suggestion.Code,
      description: suggestion.Description,
      category: suggestion.Category,
      quantity: 1,
      price: suggestion.Selprice > 0 ? suggestion.Selprice : "",
      import: suggestion.Import,
    };
    setParts(updatedParts);
    if (isAssembly) {
      if (suggestion.Import === 1) {
        callAssemblyPartsApi(suggestion.Code);
      }
    }
    setSuggestions([]);
    setActiveRowIndex(null);
    setItemsPopup(false);
    setItemListSearchTerm("")
  };

  const callAssemblyPartsApi = async (itemCode) => {
    console.log("itemCode in callAssemblyPartsApi:", itemCode);
    try {
      const response = await axios.get(
        `${INVENTORY_BASE_URL}/api/Search_Items/InventoryList?cmpcode=${companyCode}&guid=05937FE6-0E7F-4FBE-AC35-66997959BCCE&mod=assembly&Loc=MASTER&searchKey=${itemCode}`
      );
      const data = response.data;
      console.log("Assembly Parts Data:", data);

      if (data.length > 0) {
        const assemblyPart = {
          item: data[0].Code,
          description: data[0].Description,
          category: data[0].Category,
          quantity: 1,
          price: data[0].Selprice,
          import: data[0].Import,
        };

        setParts((prevParts) => {
          const newParts = [...prevParts];
          newParts.splice(activeRowIndex + 1, 0, assemblyPart);
          return newParts;
        });
      }
    } catch (error) {
      console.error("Error fetching assembly parts:", error);
    }
  };

  const handleSuggestionClick2 = (suggestion) => {
    console.log("suggestion clicked:", suggestion);
    const updatedParts = [...parts];
    updatedParts[activeRowIndex] = {
      item: suggestion.Code,
      description: suggestion.Description,
      category: suggestion.Category,
      quantity: 1,
      price: suggestion.Selprice,
      import: suggestion.Import,
    };
    setParts(updatedParts);
    setSuggestions([]);
    setActiveRowIndex(null);
  };

  const handleAddRow = () => {
    setParts((prev) => {
      const updated = [
        ...prev,
        {
          item: "",
          description: "",
          category: "",
          quantity: 1,
          price: "",
          amount: "",
          vatAmount: "",
          netTotal: "",
        },
      ];

      setTimeout(() => {
        addRowRefs.current[updated?.length - 1]?.focus();
      }, 0);

      return updated;
    });
  };

  const handleDeleteRow = (index) => {
    const updated = [...parts];
    updated.splice(index, 1);
    setParts(updated);
  };

  const handleHideRow = (index) => {
    const updated = [...parts];
    updated[index].isHidden = !updated[index].isHidden;
    setParts(updated);
  };

  const [totalPartsAmount, setTotalPartsAmount] = useState(null);
  const [allItemsList, setAllItemsList] = useState(null);

  useEffect(() => {
    fetchAllItemsList();
  }, []);

  const fetchAllItemsList = async () => {
    try {
      const response = await axios.get(
        `${INVENTORY_BASE_URL}/api/Search_Items/InventoryList?cmpcode=${companyCode}&guid=05937FE6-0E7F-4FBE-AC35-66997959BCCE&mod=All&Loc=MASTER&searchKey=NA`
      );
      const data = response.data;
      console.log(" All parts list:", data);
      setAllItemsList(data);
    } catch (error) {
      console.error("Error loading parts list:", error);
      setAllItemsList([]);
    }
  };
  console.log("allItemsList", allItemsList);

  useEffect(() => {
    const totalAmount = parts.reduce((acc, part) => {
      const qty = Number(part.quantity) || 0;
      const price = Number(part.price) || 0;
      return acc + qty * price;
    }, 0);
    setPartsTotal(totalAmount);
    setTotalPartsAmount(totalAmount);
  }, [parts, setPartsTotal]);

  const searchResult = async (searchValue) => {
    if (searchValue.length < 1) {
      return;
    } else {
      const response = await axios.get(
        `${INVENTORY_BASE_URL}/api/Search_Items/InventoryList?cmpcode=${companyCode}&guid=05937FE6-0E7F-4FBE-AC35-66997959BCCE&mod=Desc&Loc=MASTER&searchKey=${searchValue}`
      );
      const data = response.data;
      console.log("parts searchResult:", data);
      setSearchResultData(data);
    }
  };

  const partsSuggestions = [
    {
      name: "Oil Filter",
      price: 20,
      description: "Cleans engine oil.",
      category: "Engine",
    },
    {
      name: "Air Filter",
      price: 15,
      description: "Filters intake air.",
      category: "Engine",
    },
    {
      name: "Brake Pads",
      price: 75,
      description: "Stops the vehicle.",
      category: "Brakes",
    },
    {
      name: "Spark Plug",
      price: 10,
      description: "Ignites fuel.",
      category: "Ignition",
    },
  ];

  const [highlightedIndex, setHighlightedIndex] = useState(0);
  const [itemsPopup, setItemsPopup] = useState(false);

  const quantityRefs = useRef([]);
  const priceRefs = useRef([]);
  const addRowRefs = useRef([]);
  const rowRefs = useRef([]);

  const [itemListSearchTerm, setItemListSearchTerm] = useState("");
  const [filteredList, setFilteredList] = useState([]);
  const [itemListHighlightedIndex, setItemListHighlightedIndex] = useState(0);

  useEffect(() => {
    if (!itemListSearchTerm) {
      setFilteredList(allItemsList);
    } else {
      const filtered = allItemsList.filter(
        (item) =>
          item.Description?.toLowerCase().includes(
            itemListSearchTerm.toLowerCase()
          ) ||
          item.Code?.toLowerCase().includes(itemListSearchTerm.toLowerCase())
      );
      setFilteredList(filtered);
      setHighlightedIndex(0);
    }
  }, [itemListSearchTerm, allItemsList]);

  const searchInputRef = useRef(null);

  useEffect(() => {
    if (itemsPopup) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100);
    }
  }, [itemsPopup]);

  return (
    <div className="">
      {/* Section Header */}
      <div className="bg-gradient-to-r from-indigo-600 to-indigo-700 px-5 py-3 flex items-center justify-between">
        <div className="flex items-center gap-2">
          <svg className="h-5 w-5 text-indigo-100" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2m-3 7h3m-3 4h3m-6-4h.01M9 16h.01" />
          </svg>
          <h3 className="text-sm font-semibold text-white tracking-wide">Parts & Services</h3>
        </div>
        <span className="text-[10px] font-medium text-indigo-200 bg-indigo-500/30 px-2.5 py-1 rounded-full">
          {parts.length} item{parts.length !== 1 ? "s" : ""}
        </span>
      </div>

      {/* Table */}
      <div className="overflow-x-auto border-x border-b border-slate-200 rounded-b-xl">
        <table className="w-full text-xs">
          <thead>
            <tr className="bg-slate-100 text-slate-600 font-semibold text-[11px] uppercase tracking-wider">
              <th className="px-3 py-2.5 text-left w-[140px]">Code</th>
              <th className="px-3 py-2.5 text-left">Description</th>
              <th className="px-3 py-2.5 text-left w-[100px]">Category</th>
              <th className="px-3 py-2.5 text-right w-[80px]">Quantity</th>
              <th className="px-3 py-2.5 text-right w-[100px]">Price (AED)</th>
              <th className="px-3 py-2.5 text-center w-[100px]">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {parts.length === 0 && (
              <tr>
                <td colSpan={6} className="px-3 py-8 text-center text-slate-400 text-sm">
                  No parts added yet. Click <span className="font-semibold text-indigo-500">+ Add</span> below to add parts or services.
                </td>
              </tr>
            )}
            {parts.map((part, index) => (
              <tr
                key={index}
                className={`${part.isHidden ? "opacity-30" : ""} ${index % 2 === 0 ? "bg-white" : "bg-slate-50/50"} hover:bg-indigo-50/40 transition-colors`}
              >
                <td className="px-3 py-1.5 relative">
                  <input
                    ref={(el) => (addRowRefs.current[index] = el)}
                    type="text"
                    className="w-full rounded-lg px-2.5 py-1.5 border border-slate-200 text-xs focus:ring-1 focus:ring-indigo-500/30 focus:border-indigo-400 bg-white"
                    placeholder="Code..."
                    value={part.item}
                    onChange={(e) => handlePartChange(index, "item", e.target.value)}
                    onFocus={() => setActiveRowIndex(index)}
                    onKeyDown={(e) => {
                      if (searchResultData?.length > 0) {
                        if (e.key === "ArrowDown") {
                          e.preventDefault();
                          setHighlightedIndex((prev) =>
                            prev < searchResultData.length - 1 ? prev + 1 : 0
                          );
                        } else if (e.key === "ArrowUp") {
                          e.preventDefault();
                          setHighlightedIndex((prev) =>
                            prev > 0 ? prev - 1 : searchResultData.length - 1
                          );
                        } else if (e.key === "Enter") {
                          e.preventDefault();
                          const selected = searchResultData[highlightedIndex];
                          if (selected) {
                            handleSuggestionClick(selected);
                            setTimeout(() => {
                              quantityRefs.current[index]?.focus();
                            }, 0);
                          }
                        } else if (e.key === "F2") {
                          e.preventDefault();
                          setItemsPopup(true);
                        }
                      } else {
                        if (e.key === "F2") {
                          e.preventDefault();
                          setItemsPopup(true);
                        }
                        return;
                      }
                    }}
                    onBlur={() => {
                      setHighlightedIndex(0);
                    }}
                  />
                  {activeRowIndex === index && part.item?.length > 0 && (
                    <div className="absolute left-0 right-0 top-full mt-0.5 z-20 bg-white border border-indigo-200 rounded-xl shadow-xl overflow-hidden">
                      <div className="max-h-56 overflow-y-auto">
                        {searchResultData?.map((sug, i) => (
                          <div
                            key={i}
                            onClick={() => handleSuggestionClick(sug)}
                            className={`cursor-pointer text-xs ${i === highlightedIndex ? "bg-indigo-50" : "hover:bg-slate-50"}`}
                          >
                            <div className="grid grid-cols-3 divide-x divide-slate-100 border-b border-slate-50 last:border-0">
                              <span className="px-3 py-2 font-medium text-indigo-700">{sug.Code}</span>
                              <span className="px-3 py-2 text-slate-600 col-span-1">{sug.Description}</span>
                              <span className="px-3 py-2 text-slate-400">{sug.Category}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
                </td>

                <td className="px-3 py-1.5">
                  <input
                    className="w-full rounded-lg px-2.5 py-1.5 border border-slate-200 text-xs focus:ring-1 focus:ring-indigo-500/30 focus:border-indigo-400 bg-white"
                    value={part.description}
                    onChange={(e) => handlePartChange(index, "description", e.target.value)}
                    placeholder="Description"
                  />
                </td>

                <td className="px-3 py-1.5">
                  <input
                    className="w-full rounded-lg px-2.5 py-1.5 border border-slate-200 text-xs focus:ring-1 focus:ring-indigo-500/30 focus:border-indigo-400 bg-white"
                    value={part.category}
                    onChange={(e) => handlePartChange(index, "category", e.target.value)}
                    placeholder="Category"
                  />
                </td>

                <td className="px-3 py-1.5">
                  <input
                    ref={(el) => (quantityRefs.current[index] = el)}
                    className="w-full rounded-lg px-2.5 py-1.5 border border-slate-200 text-xs text-right focus:ring-1 focus:ring-indigo-500/30 focus:border-indigo-400 bg-white"
                    value={part.quantity}
                    onChange={(e) => handlePartChange(index, "quantity", e.target.value)}
                    onKeyDown={(e) => {
                      if (part.quantity <= 0) return;
                      if (e.key == "Enter") {
                        e.preventDefault();
                        setTimeout(() => {
                          priceRefs.current[index]?.focus();
                        }, 0);
                      }
                    }}
                  />
                </td>

                <td className="px-3 py-1.5">
                  <input
                    ref={(el) => (priceRefs.current[index] = el)}
                    className="w-full rounded-lg px-2.5 py-1.5 border border-slate-200 text-xs text-right focus:ring-1 focus:ring-indigo-500/30 focus:border-indigo-400 bg-white"
                    value={part.price > 0 ? part.price : ''}
                    onChange={(e) => handlePartChange(index, "price", e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key == "Enter") {
                        e.preventDefault();
                        handleAddRow();
                      }
                    }}
                    placeholder="0.00"
                  />
                </td>

                <td className="px-3 py-1.5">
                  <div className="flex items-center justify-center gap-1">
                    <button
                      onClick={() => handleDeleteRow(index)}
                      className="p-1.5 text-red-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-colors"
                      title="Delete"
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                      </svg>
                    </button>
                    <button
                      onClick={() => handleHideRow(index)}
                      className={`p-1.5 rounded-lg transition-colors ${part.isHidden ? "text-blue-400 hover:text-blue-600 hover:bg-blue-50" : "text-amber-400 hover:text-amber-600 hover:bg-amber-50"}`}
                      title={part.isHidden ? "Unhide" : "Hide"}
                    >
                      <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        {part.isHidden ? (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z M2.458 12C3.732 7.943 7.523 5 12 5c4.478 0 8.268 2.943 9.542 7-1.274 4.057-5.064 7-9.542 7-4.477 0-8.268-2.943-9.542-7z" />
                        ) : (
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13.875 18.825A10.05 10.05 0 0112 19c-4.478 0-8.268-2.943-9.543-7a9.97 9.97 0 011.563-3.029m5.858.908a3 3 0 114.243 4.243M9.878 9.878l4.242 4.242M9.88 9.88l-3.29-3.29m7.532 7.532l3.29 3.29M3 3l3.59 3.59m0 0A9.953 9.953 0 0112 5c4.478 0 8.268 2.943 9.543 7a10.025 10.025 0 01-4.132 5.411m0 0L21 21" />
                        )}
                      </svg>
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>

        {/* Footer Actions */}
        <div className="flex items-center justify-between px-4 py-3 bg-slate-50 border-t border-slate-200">
          <button
            type="button"
            onClick={handleAddRow}
            className="flex items-center gap-1.5 px-3.5 py-1.5 text-xs font-semibold text-indigo-600 bg-indigo-50 hover:bg-indigo-100 active:bg-indigo-200 rounded-lg transition-all"
          >
            <svg className="h-3.5 w-3.5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 4v16m8-8H4" />
            </svg>
            Add Item
          </button>
          {totalPartsAmount > 0 ? (
            <div className="flex items-center gap-2">
              <span className="text-[11px] font-medium text-slate-500">Total Amount:</span>
              <span className="text-sm font-bold text-indigo-700 bg-indigo-50 px-3 py-1 rounded-lg">
                AED {totalPartsAmount.toLocaleString()}
              </span>
            </div>
          ) : null}
        </div>
      </div>

      {/* All Items Popup */}
      {itemsPopup && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl max-h-[85vh] w-full max-w-4xl overflow-hidden">
            <div className="flex items-center justify-between px-6 py-4 border-b border-slate-200">
              <h2 className="text-base font-semibold text-slate-800">All Items List</h2>
              <button
                onClick={() => setItemsPopup(false)}
                className="p-1.5 text-slate-400 hover:text-slate-600 hover:bg-slate-100 rounded-lg transition-colors"
              >
                <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="p-4">
              <div className="relative mb-4">
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-slate-400">
                  <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z" />
                  </svg>
                </span>
                <input
                  type="text"
                  ref={searchInputRef}
                  placeholder="Search items by code or description..."
                  className="w-full pl-9 pr-9 py-2 border border-slate-300 rounded-lg text-xs focus:ring-1 focus:ring-indigo-500/20 focus:border-indigo-500"
                  value={itemListSearchTerm}
                  onChange={(e) => setItemListSearchTerm(e.target.value)}
                  onKeyDown={(e) => {
                    if (e.key === "ArrowDown") {
                      e.preventDefault();
                      setItemListHighlightedIndex((prev) => {
                        const next = prev < filteredList.length - 1 ? prev + 1 : 0;
                        setTimeout(() => {
                          rowRefs.current[next]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                        }, 0);
                        return next;
                      });
                    } else if (e.key === "ArrowUp") {
                      e.preventDefault();
                      setItemListHighlightedIndex((prev) => {
                        const next = prev > 0 ? prev - 1 : filteredList.length - 1;
                        setTimeout(() => {
                          rowRefs.current[next]?.scrollIntoView({ behavior: "smooth", block: "nearest" });
                        }, 0);
                        return next;
                      });
                    } else if (e.key === "Enter") {
                      e.preventDefault();
                      const selected = filteredList[itemListHighlightedIndex];
                      if (selected) handleSuggestionClick(selected);
                    }
                  }}
                />
                {itemListSearchTerm && (
                  <button
                    type="button"
                    onClick={() => setItemListSearchTerm("")}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-slate-400 hover:text-slate-600"
                  >
                    <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                    </svg>
                  </button>
                )}
              </div>

              <div tabIndex={0} className="max-h-[55vh] outline-none overflow-y-auto rounded-xl border border-slate-200">
                <table className="w-full text-xs">
                  <thead className="sticky top-0 z-10">
                    <tr className="bg-slate-100 text-slate-600 font-semibold text-[11px] uppercase tracking-wider">
                      <th className="px-3 py-2.5 text-left">Code</th>
                      <th className="px-3 py-2.5 text-left">Description</th>
                      <th className="px-3 py-2.5 text-left w-[100px]">Category</th>
                      <th className="px-3 py-2.5 text-right w-[80px]">Stock</th>
                      <th className="px-3 py-2.5 text-right w-[100px]">Price</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-slate-100">
                    {filteredList?.map((part, index) => (
                      <tr
                        key={index}
                        ref={(el) => (rowRefs.current[index] = el)}
                        onClick={() => handleSuggestionClick(part)}
                        className={`cursor-pointer transition-colors ${index === itemListHighlightedIndex ? "bg-indigo-50" : "bg-white hover:bg-slate-50"}`}
                      >
                        <td className="px-3 py-2 font-medium text-indigo-700">{part.Code}</td>
                        <td className="px-3 py-2 text-slate-600">{part.Description}</td>
                        <td className="px-3 py-2 text-slate-400">{part.Category}</td>
                        <td className="px-3 py-2 text-right text-slate-600">{part.Stock}</td>
                        <td className="px-3 py-2 text-right font-medium text-slate-700">
                          {part.Selprice > 0 ? `AED ${part.Selprice}` : "-"}
                        </td>
                      </tr>
                    ))}
                    {filteredList?.length === 0 && (
                      <tr>
                        <td colSpan={5} className="px-3 py-8 text-center text-slate-400">
                          No items found.
                        </td>
                      </tr>
                    )}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default PartsGrid;
