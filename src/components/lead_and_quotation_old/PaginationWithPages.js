import React from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";

const getPagination = (totalPages, currentPage) => {
  const pages = [];
  if (totalPages <= 7) {
    for (let i = 1; i <= totalPages; i++) {
      pages.push(i);
    }
  } else {
    pages.push(1);
    if (currentPage > 4) {
      pages.push("...");
    }
    const start = Math.max(2, currentPage - 1);
    const end = Math.min(totalPages - 1, currentPage + 1);
    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    if (currentPage < totalPages - 3) {
      pages.push("...");
    }
    pages.push(totalPages);
  }
  return pages;
};

const Pagination = ({
  currentPage,
  totalPages,
  itemsPerPage,
  itemsPerPageOptions,
  totalItems,
  handlePageChange,
  handleItemsPerPageChange,
  variant = "full", // 'compact' or 'full'
}) => {
  const startIndex = (currentPage - 1) * itemsPerPage;

  return (
    <div>
      {variant === "full" && (
        <>
          {totalPages > 1 && (
            <div className="flex lg:flex-row flex-col lg:items-center items-end space-x-2">
              <div className="flex items-center gap-2">
                <label htmlFor="itemsPerPage" className="lg:text-sm text-xs ">
                  Show rows per page{" "}
                </label>
                <select
                  id="itemsPerPage"
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                  className="border border-gray-300 rounded px-2 py-1 text-sm "
                >
                  {itemsPerPageOptions?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <span className="font-semibold">{startIndex + 1}</span> to{" "}
                <span className="font-semibold">
                  {Math.min(startIndex + itemsPerPage, totalItems)}
                </span>{" "}
                of <span className="font-semibold">{totalItems}</span>
              </div>
              <div className="flex gap-1 items-center">
                <button
                  className="p-1 bg-blue-500 text-white rounded disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={currentPage === 1}
                  onClick={() => handlePageChange(currentPage - 1)}
                >
                  <ChevronLeft size={16} />{" "}
                </button>

                <button
                  className="p-1 bg-blue-500 text-white rounded disabled:opacity-50"
                  disabled={currentPage === totalPages}
                  onClick={() => handlePageChange(currentPage + 1)}
                >
                  <ChevronRight size={16} />
                </button>
              </div>
            </div>
          )}
        </>
      )}
      {variant === "compact" && (
        <>
          {totalPages > 1 && (
            <div className="flex lg:flex-row flex-col w-full lg:space-y-0 space-y-4 justify-between items-center mt-4 border p-3 rounded-lg bg-white shadow">
              <div className="flex items-center gap-2">
                <label htmlFor="itemsPerPage" className="text-sm font-semibold">
                  Show rows per page{" "}
                </label>
                <select
                  id="itemsPerPage"
                  value={itemsPerPage}
                  onChange={handleItemsPerPageChange}
                  className="border border-gray-300 rounded px-2 py-1 text-sm "
                >
                  {itemsPerPageOptions?.map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div className="flex items-center gap-4">
                <div className=" lg:flex hidden gap-1">
                  Showing{" "}
                  <span className="font-semibold">{startIndex + 1}</span> to{" "}
                  <span className="font-semibold">
                    {Math.min(startIndex + itemsPerPage, totalItems)}
                  </span>{" "}
                  of <span className="font-semibold">{totalItems}</span>
                </div>
                <div className="flex gap-1">
                  <button
                    className="p-1 bg-white text-gray-600 rounded border disabled:opacity-50 font-semibold disabled:cursor-not-allowed"
                    disabled={currentPage === 1}
                    onClick={() => handlePageChange(currentPage - 1)}
                  >
                    <ChevronLeft size={16} />{" "}
                  </button>
                  {getPagination(totalPages, currentPage).map((page, index) => (
                    <button
                      key={index}
                      disabled={page === "..."}
                      className={`px-2 py-1 rounded  ${
                        currentPage === page
                          ? "bg-blue-600 text-white font-semibold"
                          : "bg-gray-100 border"
                      } ${page === "..." ? "cursor-default" : ""}`}
                      onClick={() => page !== "..." && handlePageChange(page)}
                    >
                      {page}
                    </button>
                  ))}
                  <button
                    className="p-1 bg-white hover:bg-gray-50 text-gray-600 border rounded disabled:opacity-50 "
                    disabled={currentPage === totalPages}
                    onClick={() => handlePageChange(currentPage + 1)}
                  >
                    <ChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default Pagination;
