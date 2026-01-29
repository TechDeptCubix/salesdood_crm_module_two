import React, { useState, useEffect, useCallback } from "react";
import useApi from "../../hooks/useApi";
import ProductListing from "../salesInvoice/ProductsModal";

const StockManagement = () => {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [searchBy, setSearchBy] = useState("UNIVERSAL");
  const { request } = useApi();
  const COMPANY_CODE = localStorage.getItem("companyCode");
  const API_PATHS = localStorage.getItem("apiPaths")
    ? JSON.parse(localStorage.getItem("apiPaths"))
    : "-";
  const BASE_URL = API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

  const fetchProductData = useCallback(
    async (query, searchByValue, location = "A") => {
      // Empty string to "-"
      const effectiveQuery = query?.trim() === "" ? "-" : query?.trim() || "-";
      const formattedQuery = effectiveQuery.replace(/\//g, "%2F");

      try {
        setLoading(true);
        const url = `${BASE_URL}/api/CRMStockList/${COMPANY_CODE}/${searchByValue}/${formattedQuery}/${location}/-`;
        const response = await request({
          url: url,
          method: "GET",
          timeout: 5000,
        });
        if (response) {
          setProducts(response);
        } else {
          setProducts([]);
        }
      } catch (err) {
        console.error("Failed to fetch product data", err);
        setProducts([]);
      } finally {
        setLoading(false);
      }
    },
    [BASE_URL, COMPANY_CODE, request],
  );

  useEffect(() => {
    fetchProductData(searchQuery, searchBy);
  }, [searchQuery, searchBy]);

  const refreshProducts = useCallback(() => {
    fetchProductData(searchQuery, searchBy);
  }, [fetchProductData, searchQuery, searchBy]);

  const handleProductSelect = (product) => {
    console.log("Selected Product:", product);
  };

  return (
    <div className="h-screen  w-[calc(100vw-13rem)]">
      <ProductListing
        modalSuggestions={products}
        loading={loading}
        searchBy={searchBy}
        setSearchBy={setSearchBy}
        onSearchQueryChange={setSearchQuery}
        handleProductSelect={handleProductSelect}
        onRefresh={refreshProducts}
      />
    </div>
  );
};

export default StockManagement;
