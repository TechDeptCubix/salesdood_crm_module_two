import React, { useState, useMemo } from 'react';
import { Search, X, Package, DollarSign, Layers, CheckCircle2, AlertCircle, ShoppingBag } from 'lucide-react';
import { PRODUCT_CATALOG } from '../data/productCatalog';

export function ProductSearchModal({ isOpen, onClose, initialMaxAmount = '' }) {
  const [maxAmount, setMaxAmount] = useState(initialMaxAmount);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedCategory, setSelectedCategory] = useState('all');

  const categories = useMemo(() => {
    const cats = new Set(PRODUCT_CATALOG.map(p => p.category));
    return ['all', ...Array.from(cats)];
  }, []);

  const filteredProducts = useMemo(() => {
    const limit = maxAmount ? Number(maxAmount) : null;
    const term = searchTerm.toLowerCase().trim();

    return PRODUCT_CATALOG.filter(product => {
      // Filter by max price / booked amount
      const matchesAmount = limit === null || product.price <= limit;

      // Filter by keyword (item name or description)
      const matchesSearch = !term || 
        product.itemName.toLowerCase().includes(term) ||
        product.description.toLowerCase().includes(term) ||
        product.category.toLowerCase().includes(term) ||
        product.id.toLowerCase().includes(term);

      // Filter by category
      const matchesCategory = selectedCategory === 'all' || product.category === selectedCategory;

      return matchesAmount && matchesSearch && matchesCategory;
    });
  }, [maxAmount, searchTerm, selectedCategory]);

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4 overflow-y-auto">
      <div className="bg-white w-full max-w-4xl rounded-2xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[90vh]">
        
        {/* Modal Header */}
        <div className="bg-slate-900 text-white p-5 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="p-2.5 bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 rounded-xl">
              <Package className="w-6 h-6" />
            </div>
            <div>
              <h2 className="text-lg font-bold leading-tight">Search Products Below Booked Amount</h2>
              <p className="text-xs text-slate-400">Lookup catalog items, specifications, prices & stock quantities matching customer budget</p>
            </div>
          </div>
          <button 
            onClick={onClose}
            className="p-2 text-slate-400 hover:text-white hover:bg-slate-800 rounded-lg transition-colors"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Inputs & Filter Controls Bar */}
        <div className="p-5 bg-slate-50 border-b border-slate-200 space-y-4">
          <div className="grid grid-cols-1 md:grid-cols-12 gap-3">
            
            {/* 1. Booked Amount / Max Price Input */}
            <div className="md:col-span-5 flex flex-col">
              <label htmlFor="modal-max-booked-amount" className="text-xs font-bold text-slate-700 mb-1 flex items-center justify-between">
                <span>Booked Amount / Max Budget (AED)</span>
                {maxAmount && <span className="text-emerald-700 font-extrabold">≤ {Number(maxAmount).toLocaleString()} AED</span>}
              </label>
              <div className="relative">
                <span className="absolute left-3 top-2.5 text-xs font-extrabold text-emerald-700 bg-emerald-100 px-1.5 py-0.5 rounded border border-emerald-300">≤ AED</span>
                <input
                  id="modal-max-booked-amount"
                  type="number"
                  min="0"
                  step="1000"
                  placeholder="Enter max booked amount (e.g. 15000)..."
                  value={maxAmount}
                  onChange={(e) => setMaxAmount(e.target.value)}
                  className="w-full pl-20 pr-8 py-2 text-sm border-2 border-emerald-400 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-900 font-bold bg-white"
                />
                {maxAmount && (
                  <button 
                    onClick={() => setMaxAmount('')}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* 2. Keyword Search Input (Item Name / Description) */}
            <div className="md:col-span-4 flex flex-col">
              <label htmlFor="modal-product-keyword" className="text-xs font-bold text-slate-700 mb-1">
                Search Item Name / Description
              </label>
              <div className="relative">
                <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
                <input
                  id="modal-product-keyword"
                  type="text"
                  placeholder="Type product name or feature..."
                  value={searchTerm}
                  onChange={(e) => setSearchTerm(e.target.value)}
                  className="w-full pl-9 pr-8 py-2 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-white"
                />
                {searchTerm && (
                  <button 
                    onClick={() => setSearchTerm('')}
                    className="absolute right-3 top-3 text-slate-400 hover:text-slate-600"
                  >
                    <X className="w-4 h-4" />
                  </button>
                )}
              </div>
            </div>

            {/* 3. Category Filter */}
            <div className="md:col-span-3 flex flex-col">
              <label htmlFor="modal-product-category" className="text-xs font-bold text-slate-700 mb-1">
                Category
              </label>
              <select
                id="modal-product-category"
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="w-full py-2 px-3 text-sm border border-slate-300 rounded-xl focus:ring-2 focus:ring-emerald-500 text-slate-800 bg-white"
              >
                {categories.map(cat => (
                  <option key={cat} value={cat}>
                    {cat === 'all' ? 'All Categories' : cat}
                  </option>
                ))}
              </select>
            </div>

          </div>

          {/* Result Summary Bar */}
          <div className="flex items-center justify-between text-xs text-slate-600 pt-1">
            <span className="font-semibold">
              Found <strong className="text-slate-900">{filteredProducts.length}</strong> product(s) matching criteria
            </span>
            {maxAmount && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 bg-emerald-100 text-emerald-800 font-bold rounded-lg border border-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Filtered items priced ≤ {Number(maxAmount).toLocaleString()} AED
              </span>
            )}
          </div>
        </div>

        {/* Product List Table / Grid View */}
        <div className="p-5 overflow-y-auto flex-1 space-y-4">
          {filteredProducts.length > 0 ? (
            <div className="border border-slate-200 rounded-xl overflow-hidden shadow-2xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                    <th className="py-3 px-4">Item Name & ID</th>
                    <th className="py-3 px-4">Description</th>
                    <th className="py-3 px-4 text-right">Unit Price (AED)</th>
                    <th className="py-3 px-4 text-center">Available Quantity</th>
                    <th className="py-3 px-4 text-center">Status</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 text-xs text-slate-800 bg-white">
                  {filteredProducts.map((product) => {
                    const isWithinBudget = maxAmount ? product.price <= Number(maxAmount) : true;

                    return (
                      <tr key={product.id} className="hover:bg-slate-50 transition-colors">
                        
                        {/* Item Name & ID */}
                        <td className="py-3.5 px-4 font-bold text-slate-900 min-w-[220px]">
                          <div className="flex items-start gap-2">
                            <ShoppingBag className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                            <div>
                              <div className="text-xs font-bold text-slate-900">{product.itemName}</div>
                              <span className="text-[10px] font-mono text-slate-400 bg-slate-100 px-1.5 py-0.5 rounded border border-slate-200 inline-block mt-0.5">
                                {product.id}
                              </span>
                            </div>
                          </div>
                        </td>

                        {/* Description */}
                        <td className="py-3.5 px-4 text-slate-600 max-w-sm">
                          <p className="line-clamp-2 text-xs leading-relaxed">{product.description}</p>
                          <span className="inline-block text-[10px] text-slate-500 font-semibold bg-slate-100 px-2 py-0.5 rounded mt-1">
                            {product.category}
                          </span>
                        </td>

                        {/* Price */}
                        <td className="py-3.5 px-4 text-right font-extrabold text-slate-900 whitespace-nowrap">
                          <div className="text-sm text-emerald-700 font-extrabold">
                            {product.price.toLocaleString()} AED
                          </div>
                          {maxAmount && (
                            <div className="text-[10px] text-slate-400 font-normal">
                              {product.price <= Number(maxAmount) ? (
                                <span className="text-emerald-600 font-bold">Within budget</span>
                              ) : (
                                <span className="text-rose-500 font-bold">Exceeds budget</span>
                              )}
                            </div>
                          )}
                        </td>

                        {/* Quantity */}
                        <td className="py-3.5 px-4 text-center font-bold whitespace-nowrap">
                          <span className={`inline-flex items-center gap-1 px-2.5 py-1 rounded-full text-xs font-bold ${
                            product.quantity > 20 
                              ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                              : product.quantity > 5 
                              ? 'bg-amber-50 text-amber-700 border border-amber-200'
                              : 'bg-rose-50 text-rose-700 border border-rose-200'
                          }`}>
                            <Layers className="w-3 h-3" />
                            {product.quantity} units in stock
                          </span>
                        </td>

                        {/* Status / Badge */}
                        <td className="py-3.5 px-4 text-center whitespace-nowrap">
                          {isWithinBudget ? (
                            <span className="px-2 py-0.5 text-[10px] font-extrabold text-emerald-800 bg-emerald-100 border border-emerald-300 rounded-full">
                              Eligible Product
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 text-[10px] font-extrabold text-slate-500 bg-slate-100 border border-slate-200 rounded-full">
                              Above Budget
                            </span>
                          )}
                        </td>

                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          ) : (
            <div className="text-center py-12 bg-slate-50 rounded-xl border border-slate-200 space-y-2">
              <AlertCircle className="w-10 h-10 text-slate-400 mx-auto" />
              <h3 className="text-sm font-bold text-slate-800">No products found</h3>
              <p className="text-xs text-slate-500">Try adjusting the maximum booked amount or search keywords.</p>
            </div>
          )}
        </div>

        {/* Modal Footer */}
        <div className="p-4 bg-slate-100 border-t border-slate-200 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="px-5 py-2 bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs rounded-xl transition-colors"
          >
            Close Search
          </button>
        </div>

      </div>
    </div>
  );
}
