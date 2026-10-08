import axios from "axios";
import React, { useEffect, useState ,  useRef  } from "react";
import { INVENTORY_BASE_URL, companyCode } from "../../databaseName";

const SetJobCardPartsGrid = ({
  parts,
  setParts,
  setPartsTotal,
  isAssembly,
}) => {
  // const [parts, setParts] = useState([{ item: "", quantity: 1, price: "" }]);
  const [suggestions, setSuggestions] = useState([]);
  const [activeRowIndex, setActiveRowIndex] = useState(null);
  const [searchResultData, setSearchResultData] = useState(null);

  // Transform API data to match your parts structure
  useEffect(() => {
    if (parts && parts.length > 0) {
      // If parts is already populated (from props), don't overwrite
      return;
    }

    // If you need to initialize from API data, you would do it here
    // For example:
    // const apiParts = formData.transactions.map(transaction => ({
    //   item: transaction.matcode,
    //   description: transaction.description || '',
    //   category: transaction.category || '',
    //   quantity: transaction.qty,
    //   price: transaction.price
    // }));
    // setParts(apiParts);
  }, []);

  //   const handlePartChange = (index, field, value) => {
  //     searchResult(value)
  //     const newParts = [...parts];
  //     newParts[index][field] = value;
  //     setParts(newParts);

  //     if (field === "item") {
  //       setActiveRowIndex(index);
  //       const filtered = partsSuggestions.filter((part) =>
  //         part.name.toLowerCase().includes(value.toLowerCase())
  //     );
  //     setSuggestions(filtered);
  //   }
  // };
  // console.log('searchResultData:',searchResultData)
  // setSuggestions(searchResultData)

  const handlePartChange = (index, field, value) => {
    // if (field === "item" && value.length > 2) {
    //   searchResult(value);
    // }

    searchResult(value);
    const newParts = [...parts];
    newParts[index][field] = value;
    setParts(newParts);

    if (field === "item") {
      setActiveRowIndex(index);
      const filtered =
        searchResultData?.filter((part) =>
          part.Code.toLowerCase().includes(value.toLowerCase())
        ) || [];
      setSuggestions(filtered);
    }
  };

  const handleSuggestionClick = (suggestion) => {
    const updatedParts = [...parts];
    updatedParts[activeRowIndex] = {
      isHidden: false,
      item: suggestion.Code,
      description: suggestion.Description,
      category: suggestion.Category,
      quantity: 1,
      price: suggestion.Selprice > 0 ? suggestion.Selprice : '',
      // price: suggestion.Selprice,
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

  // useEffect(()=>{
  //   callAssemblyPartsApi
  // },[])

  const callAssemblyPartsApi = async (itemCode) => {
    console.log("itemCode in callAssemblyPartsApi:", itemCode);
    try {
      const response = await axios.get(
        `${INVENTORY_BASE_URL}/api/Search_Items/InventoryList?cmpcode=${companyCode}&guid=05937FE6-0E7F-4FBE-AC35-66997959BCCE&mod=assembly&Loc=MASTER&searchKey=${itemCode}`
      );
      const data = response.data;
      console.log("Assembly Parts Data:", data);
      // handleSuggestionClick2(data[0]); // Assuming you want to use the first item from the assembly parts data
      // Process the assembly parts data as needed

      if (data.length > 0) {
        const assemblyPart = {
          isHidden: false,
          item: data[0].Code,
          description: data[0].Description,
          category: data[0].Category,
          quantity: 1,
          // price: data[0].Selprice,
          price: data[0].Selprice > 0 ? data[0].Selprice : '',
          import: data[0].Import,
        };

        setParts((prevParts) => {
          const newParts = [...prevParts];
          // Insert right after the selected row
          newParts.splice(activeRowIndex + 1, 0, assemblyPart);
          return newParts;
        });
      }
    } catch (error) {
      console.error("Error fetching assembly parts:", error);
    }
  };

  const handleAddRow = () => {
    setParts([
      ...parts,
      {
        isHidden: false,
        item: "",
        description: "",
        category: "",
        quantity: 1,
        price: "",
        import: "",
      },
    ]);
  };

  const handleDeleteRow = (index) => {
    const updated = [...parts];
    updated.splice(index, 1);
    setParts(updated);
  };

  const handleHideRow = (index) => {
    const updated = [...parts];
    updated[index].isHidden = !updated[index].isHidden; // Toggle visibility
    setParts(updated);
  };

  const [totalPartsAmount, setTotalPartsAmount] = useState(null);

  const [allItemsList, setAllItemsList] = useState(null);

  useEffect(() => {
    fetchAllItemsList();
  }, []);

  const fetchAllItemsList = async () => {
    const response = await axios.get(
      `${INVENTORY_BASE_URL}/api/Search_Items/InventoryList?cmpcode=${companyCode}&guid=05937FE6-0E7F-4FBE-AC35-66997959BCCE&mod=All&Loc=MASTER&searchKey=NA`
    );
    const data = response.data;
    console.log(" All parts list:", data);
    setAllItemsList(data);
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
    if (searchValue.length < 1) return;

    try {
      const response = await axios.get(
        `${INVENTORY_BASE_URL}/api/Search_Items/InventoryList?cmpcode=${companyCode}&guid=05937FE6-0E7F-4FBE-AC35-66997959BCCE&mod=Desc&Loc=MASTER&searchKey=${searchValue}`
      );
      setSearchResultData(response.data);
    } catch (error) {
      console.error("Error searching parts:", error);
    }
  };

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
      setHighlightedIndex(0); // reset selection
    }
  }, [itemListSearchTerm, allItemsList]);


   const searchInputRef = useRef(null);

  useEffect(() => {
    if (itemsPopup) {
      setTimeout(() => {
        searchInputRef.current?.focus();
      }, 100); // slight delay ensures the DOM is ready
    }
  }, [itemsPopup]);

  return (
    <div className="">
      <table className="table-auto w-full border text-sm">
        <thead>
          <tr className="bg-gray-100 text-gray-700 font-semibold">
            <th className="border px-2 py-2 text-left">Code</th>
            <th className="border px-2 py-2 text-left">Description</th>
            <th className="border px-2 py-2 text-left">Category</th>
            <th className="border px-2 py-2 text-left">Quantity</th>
            <th className="border px-2 py-2 text-left">Price (AED)</th>
            <th className="border px-2 py-2 text-left">Actions</th>
          </tr>
        </thead>
        <tbody>
          {parts.map((part, index) => (
            <tr
              key={index}
              className={part.isHidden ? "opacity-30 relative" : "relative"}
            >
              {/* Item Cell */}
              <td className="border relative">
                <input
                                  ref={(el) => (addRowRefs.current[index] = el)}

                  type="text"
                  className="w-full rounded px-2 py-1"
                  placeholder="Type Code Here..."
                  value={part.item}
                  onChange={
                    (e) => handlePartChange(index, "item", e.target.value)
                    // searchResult(e.target.value)
                  }
                 onFocus={() => setActiveRowIndex(index)}
                  onKeyDown={(e) => {
                    // if (!searchResultData?.length) return;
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
                  <ul className="absolute bg-white shadow border w-[775px]   mt-1 z-10 rounded overflow-hidden max-h-60 overflow-y-auto">
                    {/* {suggestions.map((sug, i) => ( */}
                    {searchResultData?.map(
                      (sug, i) => (
                        console.log("sug:", sug),
                        (
                          <li
                            key={i}
                            onClick={() => handleSuggestionClick(sug)}
                            className={` cursor-pointer text-sm w-auto ${i === highlightedIndex
                              ? "bg-blue-100 hover:bg-blue-100 text-black"
                              : "bg-white hover:bg-gray-100"
                              }`}
                          >
                            {/* {sug.Code} — {sug.Description} — {sug.Category} — AED{" "}
                        {sug.Selprice} */}

                            <div className="grid grid-cols-3 border border-gray-300  overflow-hidden text-sm text-gray-700 divide-x divide-gray-300">
                              <span className="px-2 py-1 box-border ">
                                {sug.Code}
                              </span>
                              <span className="px-2 py-1 box-border ">
                                {sug.Description}
                              </span>
                              <span className="px-2 py-1 box-border ">
                                {sug.Category}
                              </span>
                            </div>
                          </li>
                        )
                      )
                    )}
                  </ul>
                )}
              </td>

              {/* Description Cell */}
              <td className="border">
                <input
                  // type="number"
                  min="1"
                  className="w-full rounded px-2 py-1"
                  value={part.description}
                  onChange={(e) =>
                    handlePartChange(index, "description", e.target.value)
                  }
                />
              </td>

              {/* category cell  */}
              <td className="border">
                <input
                  // type="number"
                  // min="1"
                  className="w-full rounded px-2 py-1"
                  value={part.category}
                  onChange={(e) =>
                    handlePartChange(index, "category", e.target.value)
                  }
                />
              </td>

              {/* Quantity Cell */}
              <td className="border">
                <input
                                  ref={(el) => (quantityRefs.current[index] = el)}

                  // type="number"
                  // min="1"
                  className="w-full rounded px-2 py-1"
                  value={part.quantity}
                  onChange={(e) =>
                    handlePartChange(index, "quantity", e.target.value)
                  }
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

              {/* Price Cell */}
              <td className="border">
                <input
                  // type="number"
                                    ref={(el) => (priceRefs.current[index] = el)}

                  className="w-full rounded px-2 py-1"
                  value={part.price}
                  onChange={(e) =>
                    handlePartChange(index, "price", e.target.value)
                  }
                     onKeyDown={(e) => {
                    if (e.key == "Enter") {
                      e.preventDefault();

                      setTimeout(() => {
                        // addRowRefs.current[index]?.focus();
                        handleAddRow();
                      }, 0);
                    }
                  }}
                />
              </td>

              {/* Actions */}
              <td className="border flex justify-center items-center gap-2">
                <button
                  onClick={() => handleDeleteRow(index)}
                  className="bg-red-500 text-white  px-2 py-1 rounded-lg hover:bg-red-700 text-xs"
                >
                  Delete
                </button>
                <button
                  onClick={() => handleHideRow(index)}
                  className={`${
                    part.isHidden ? "bg-blue-500" : "bg-yellow-500"
                  } text-white px-2 py-1 rounded-lg hover:opacity-80 text-xs`}
                >
                  {part.isHidden ? "Unhide" : "Hide"}
                </button>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <div className="flex justify-between items-center">
        <button
          type="button"
          onClick={handleAddRow}
          className="text-sm rounded-lg bg-green-600 text-white hover:underline my-1 ml-1 px-2 py-1"
        >
          + Add
        </button>
        {totalPartsAmount > 0 ? 
        <div className="mt-2 text-right text-sm font-semibold mr-2">
          Total Amount:{" "}
          {/* <span className="text-green-600">AED {totalAmount.toFixed(2)}</span> */}
          <span className="text-green-600">AED {totalPartsAmount}</span>
        </div>
        :''}
      </div>
      {itemsPopup && (
        <div className="fixed inset-0 bg-black bg-opacity-50 z-50 flex items-center justify-center">
          <div className="bg-white p-6 rounded-md shadow-lg max-h-[80vh]  w-[80vw]">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-lg font-semibold">All Items List</h2>
              <button
                onClick={() => setItemsPopup(false)}
                className="text-black font-bold"
              >
                ✕
              </button>
            </div>

            {/* <ul className="divide-y divide-gray-200">
        {allItemsList?.map((item, idx) => (
          <li key={idx} className="py-2">
            {item.name}
          </li>
        ))}
      </ul> */}

            <div className="max-h-[60vh]  overflow-y-auto">
              <div className="my-2 mx-1 relative flex items-center justify-center">
                {/* Search Icon (left) */}
                <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-gray-400">
                  <svg
                    xmlns="http://www.w3.org/2000/svg"
                    className="h-4 w-4"
                    fill="none"
                    viewBox="0 0 24 24"
                    stroke="currentColor"
                  >
                    <path
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      strokeWidth="2"
                      d="M21 21l-4.35-4.35m0 0A7.5 7.5 0 104.5 4.5a7.5 7.5 0 0012.15 12.15z"
                    />
                  </svg>
                </span>

                {/* Input */}
                <input
  type="text"
  ref={searchInputRef}
  placeholder="Search items by code or description..."
  className="w-full border px-9 pr-9 py-2 rounded-md text-sm focus:ring-2 focus:ring-blue-500 outline-none"
  value={itemListSearchTerm}
  onChange={(e) => setItemListSearchTerm(e.target.value)}
  onKeyDown={(e) => {
    if (e.key === "ArrowDown") {
      e.preventDefault();
      setItemListHighlightedIndex((prev) => {
        const next = prev < filteredList.length - 1 ? prev + 1 : 0;
        setTimeout(() => {
          rowRefs.current[next]?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
        }, 0);
        return next;
      });
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setItemListHighlightedIndex((prev) => {
        const next = prev > 0 ? prev - 1 : filteredList.length - 1;
        setTimeout(() => {
          rowRefs.current[next]?.scrollIntoView({
            behavior: "smooth",
            block: "nearest",
          });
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

                {/* Clear Icon (right) */}
                {itemListSearchTerm && (
                  <button
                    type="button"
                    onClick={() => setItemListSearchTerm("")}
                    className="absolute inset-y-0 right-0 flex items-center pr-3 text-gray-400 hover:text-gray-600"
                  >
                    ✕
                  </button>
                )}
              </div>
              <div
                tabIndex={0}
                // onKeyDown={(e) => {
                //   if (e.key === "ArrowDown") {
                //     e.preventDefault();
                //     setItemListHighlightedIndex((prev) => {
                //       const next = prev < filteredList.length - 1 ? prev + 1 : 0;
                //       rowRefs.current[next]?.scrollIntoView({ block: "nearest" });
                //       return next;
                //     });
                //   } else if (e.key === "ArrowUp") {
                //     e.preventDefault();
                //     setItemListHighlightedIndex((prev) => {
                //       const next = prev > 0 ? prev - 1 : filteredList.length - 1;
                //       rowRefs.current[next]?.scrollIntoView({ block: "nearest" });
                //       return next;
                //     });
                //   } else if (e.key === "Enter") {
                //     e.preventDefault();
                //     const selected = filteredList[itemListHighlightedIndex];
                //     if (selected) handleSuggestionClick(selected);
                //   }
                // }}
                className="max-h-[60vh] outline-none"
              >
                <table className="table-auto w-full border text-sm " >
                  <thead>
                    <tr className="bg-gray-100 text-gray-700 font-semibold">
                      <th className="border px-2 py-2 w-70 text-left">Code</th>
                      <th className="border px-2 py-2 text-left">Description</th>
                      <th className="border px-2 py-2 w-20 text-left">
                        Category
                      </th>
                      <th className="border px-2 py-2 w-10 text-left">
                        Quantity
                      </th>
                      <th className="border px-2 py-2 w-10 text-left">Price</th>
                    </tr>
                  </thead>
                  <tbody>
                    {/* {allItemsList.map((part, index) => ( */}
                    {filteredList.map((part, index) => (
                      <tr
                        key={index}
                        // className="relative"
                        ref={(el) => (rowRefs.current[index] = el)}
                        onClick={() => handleSuggestionClick(part)}
                        className={`relative cursor-pointer text-sm w-auto ${index === itemListHighlightedIndex
                          ? "bg-blue-100 hover:bg-blue-100 text-black"
                          : "bg-white hover:bg-gray-100"
                          }`}

                      >
                        {/* Item Cell */}
                        <td className="border relative px-2 py-1"

                        >
                          <span className="w-full rounded px-2 py-1" >
                            {part.Code}
                          </span>


                        </td>

                        {/* Description Cell */}
                        <td className="border">
                          <span className="w-full rounded px-2 py-1">
                            {part.Description}
                          </span>


                        </td>

                        {/* category cell  */}
                        <td className="border text-center">
                          <span className="w-full rounded px-2 py-1">
                            {part.Category}
                          </span>


                        </td>

                        {/* Quantity Cell */}
                        <td className="border text-right">
                          <span className="w-full rounded px-2 py-1">
                            {part.Stock}
                          </span>

                        </td>
                        {/* Price Cell */}
                        <td className="border">
                          <span className="w-full rounded px-2 py-1">
                            {part.Selprice > 0 ? part.Selprice : null}
                          </span>


                        </td>
                      </tr>
                    ))}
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

export default SetJobCardPartsGrid;
