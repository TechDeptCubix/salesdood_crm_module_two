import React, { useState, useMemo } from 'react';
import { Package, Search, X, Plus, Minus, Check } from 'lucide-react';
import { PRODUCT_CATALOG } from '../data/productCatalog';

export function ProductSelectorSection({
  selectedProducts,
  onProductsChange,
  onAutoSetBudgetAndModel
}) {
  const [productQuery, setProductQuery] = useState('');
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);

  // Filter products by query
  const filteredProducts = useMemo(() => {
    const q = productQuery.toLowerCase().trim();
    if (!q) return PRODUCT_CATALOG;
    return PRODUCT_CATALOG.filter(item => (
      item.itemName.toLowerCase().includes(q) ||
      item.id.toLowerCase().includes(q) ||
      item.description.toLowerCase().includes(q) ||
      (item.category && item.category.toLowerCase().includes(q))
    ));
  }, [productQuery]);

  const handleSelectProduct = (product) => {
    const exists = selectedProducts.some(p => p.id === product.id);
    let updated;
    if (exists) {
      updated = selectedProducts.filter(p => p.id !== product.id);
    } else {
      updated = [...selectedProducts, { ...product, selectedQty: 1 }];
    }
    onProductsChange(updated);
    setIsDropdownOpen(false); // Close search dropdown on selection

    if (onAutoSetBudgetAndModel) {
      onAutoSetBudgetAndModel(updated);
    }
  };

  const handleUpdateQty = (productId, delta) => {
    const updated = selectedProducts.map(p => {
      if (p.id === productId) {
        const newQty = Math.max(1, (p.selectedQty || 1) + delta);
        return { ...p, selectedQty: newQty };
      }
      return p;
    });
    onProductsChange(updated);

    if (onAutoSetBudgetAndModel) {
      onAutoSetBudgetAndModel(updated);
    }
  };

  const handleRemoveProduct = (productId) => {
    const updated = selectedProducts.filter(p => p.id !== productId);
    onProductsChange(updated);

    if (onAutoSetBudgetAndModel) {
      onAutoSetBudgetAndModel(updated);
    }
  };

  const grandTotal = useMemo(() => {
    return selectedProducts.reduce((sum, p) => sum + (p.price * (p.selectedQty || 1)), 0);
  }, [selectedProducts]);

  return (
    <div className="bg-slate-900/5 border border-emerald-300/80 rounded-2xl p-4 space-y-3 shadow-2xs">
      {/* Header */}
      <div className="flex items-center gap-2">
        <div className="w-7 h-7 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0">
          <Package className="w-4 h-4" />
        </div>
        <div>
          <label className="text-xs font-bold text-slate-900 block leading-none">
            Catalog Product Inquiries
          </label>
          <span className="text-[10px] text-slate-500">
            {selectedProducts.length === 0 ? 'Search catalog to select multiple items' : `${selectedProducts.length} item(s) attached`}
          </span>
        </div>
      </div>

      {/* Search Bar Input */}
      <div className="relative">
        <div className="relative">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            placeholder="Type at least 1 letter to search products (e.g. Windshield, Armored, Hilux)..."
            value={productQuery}
            onChange={(e) => {
              const val = e.target.value;
              setProductQuery(val);
              setIsDropdownOpen(val.trim().length >= 1);
            }}
            onFocus={() => {
              if (productQuery.trim().length >= 1) {
                setIsDropdownOpen(true);
              }
            }}
            className="w-full pl-9 pr-16 py-2 text-xs border border-emerald-300 rounded-xl focus:ring-2 focus:ring-emerald-500 bg-white font-medium text-slate-900"
          />

          {productQuery.length > 0 && (
            <button
              type="button"
              onClick={() => {
                setProductQuery('');
                setIsDropdownOpen(false);
              }}
              className="absolute right-2 top-1.5 text-slate-500 hover:text-slate-800 bg-slate-100 hover:bg-slate-200 border border-slate-300 rounded-md px-2 py-0.5 transition-colors flex items-center gap-1 text-[10px] font-bold"
            >
              <X className="w-3 h-3" />
              <span>Clear</span>
            </button>
          )}
        </div>

        {/* Search Live Dropdown */}
        {isDropdownOpen && productQuery.trim().length >= 1 && (
          <div className="absolute left-0 right-0 top-full mt-1 bg-white rounded-xl border border-slate-200 shadow-xl z-30 max-h-60 overflow-y-auto divide-y divide-slate-100">
            <div className="p-2 bg-slate-50 text-[10px] font-bold text-slate-500 border-b border-slate-100 flex items-center justify-between">
              <span>{filteredProducts.length} Items Found</span>
              <button
                type="button"
                onClick={() => setIsDropdownOpen(false)}
                className="text-emerald-700 hover:underline font-bold"
              >
                Close
              </button>
            </div>
            {filteredProducts.length === 0 ? (
              <div className="p-3 text-center text-xs text-slate-500">
                No matching catalog products for "{productQuery}".
              </div>
            ) : (
              filteredProducts.map((p) => {
                const isAdded = selectedProducts.some(sp => sp.id === p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => handleSelectProduct(p)}
                    className={`p-2.5 hover:bg-emerald-50 cursor-pointer transition-colors flex items-start justify-between gap-2 group ${
                      isAdded ? 'bg-emerald-50/70' : ''
                    }`}
                  >
                    <div>
                      <div className="flex items-center gap-1.5">
                        <span className="text-xs font-bold text-slate-900 group-hover:text-emerald-700">
                          {p.itemName}
                        </span>
                        <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1 rounded border border-slate-200">
                          {p.id}
                        </span>
                        {isAdded && (
                          <span className="text-[9px] font-bold text-emerald-800 bg-emerald-100 px-1.5 py-0.2 rounded border border-emerald-300 flex items-center gap-0.5">
                            <Check className="w-3 h-3" /> Selected
                          </span>
                        )}
                      </div>
                      <p className="text-[11px] text-slate-500 line-clamp-1">{p.description}</p>
                    </div>
                    <div className="text-right shrink-0">
                      <div className="text-xs font-black text-emerald-700">{p.price.toLocaleString()} AED</div>
                      <div className="text-[10px] font-medium text-slate-500">{p.quantity} stock</div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        )}
      </div>

      {/* Selected Products Itemized List (with Quantities & Subtotals) */}
      {selectedProducts.length > 0 && (
        <div className="space-y-2 pt-1 border-t border-emerald-200/60">
          <div className="flex items-center justify-between text-xs font-bold text-slate-800">
            <span>Selected Product Inquiries ({selectedProducts.length}):</span>
            <span className="text-emerald-800 font-black text-xs bg-emerald-100 px-2.5 py-1 rounded-lg border border-emerald-300">
              Total Budget: {grandTotal.toLocaleString()} AED
            </span>
          </div>

          <div className="space-y-1.5 max-h-48 overflow-y-auto pr-0.5">
            {selectedProducts.map((p) => {
              const qty = p.selectedQty || 1;
              const subtotal = p.price * qty;

              return (
                <div
                  key={p.id}
                  className="bg-white border border-emerald-300/80 rounded-xl p-2.5 shadow-2xs flex flex-wrap items-center justify-between gap-2 text-xs"
                >
                  <div className="min-w-0 flex-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-slate-900 text-xs">{p.itemName}</span>
                      <span className="text-[9px] font-mono bg-slate-100 text-slate-600 px-1 rounded border border-slate-200">
                        {p.id}
                      </span>
                    </div>
                    <div className="text-[10px] text-slate-500 mt-0.5">
                      Unit: {p.price.toLocaleString()} AED
                    </div>
                  </div>

                  {/* Quantity Counter & Subtotal */}
                  <div className="flex items-center gap-3 shrink-0">
                    <div className="flex items-center bg-slate-100 rounded-lg border border-slate-200 p-0.5">
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(p.id, -1)}
                        className="w-5 h-5 rounded flex items-center justify-center text-slate-600 hover:bg-white hover:text-slate-900 transition-colors"
                        title="Decrease quantity"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="w-6 text-center text-xs font-bold text-slate-800">
                        {qty}
                      </span>
                      <button
                        type="button"
                        onClick={() => handleUpdateQty(p.id, 1)}
                        className="w-5 h-5 rounded flex items-center justify-center text-slate-600 hover:bg-white hover:text-slate-900 transition-colors"
                        title="Increase quantity"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>

                    <div className="text-right">
                      <span className="font-black text-emerald-700 text-xs block">
                        {subtotal.toLocaleString()} AED
                      </span>
                    </div>

                    <button
                      type="button"
                      onClick={() => handleRemoveProduct(p.id)}
                      className="text-slate-400 hover:text-rose-600 p-1 hover:bg-rose-50 rounded-lg transition-colors"
                      title="Remove product"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}
    </div>
  );
}

