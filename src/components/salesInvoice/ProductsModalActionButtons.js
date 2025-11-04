import { ChevronDown } from "lucide-react";
import { useState } from "react";

const ProductsActionsDropdown = ({ onButtonClick, selectedProduct }) => {
  const [isOpen, setIsOpen] = useState(false);

  const buttons = [
    {
      id: "f1",
      component: "DeliveryOrder",
      label: "All D.O",
      fullLabel: "All Delivery Orders",
      button: "F1",
    },
    {
      id: "f2",
      component: "PendingOrder",
      label: "Pending Order",
      fullLabel: "Pending Orders",
      button: "F2",
    },
    {
      id: "f3",
      component: "Quotations",
      label: "Quotations",
      fullLabel: "Quotations",
      button: "F3",
    },
    {
      id: "f4",
      component: "OrderRequest",
      label: "Order request",
      fullLabel: "Order Request",
      button: "F4",
    },
    {
      id: "f5",
      component: "SalesOrder",
      label: "Pending S.O",
      fullLabel: "Sales Orders",
      button: "F5",
    },
    {
      id: "f6",
      component: "Sales",
      label: "Sales",
      fullLabel: "Sales",
      button: "F6",
    },
    {
      id: "f7",
      component: "SalesmanRequest",
      label: "Salesman Request",
      fullLabel: "Salesman Request",
      button: "F7",
    },
    {
      id: "f8",
      component: "Purchase",
      label: "Purchase",
      fullLabel: "Purchase",
      button: "F8",
    },
    {
      id: "f9",
      component: "AllTransactions",
      label: "All Transaction",
      fullLabel: "All Transaction",
      button: "F9",
    },
    {
      id: "f10",
      component: "Claim",
      label: "Claim",
      fullLabel: "Claim",
      button: "F10",
    },
    {
      id: "f11",
      component: "QuotationTrack",
      label: "Quotations Track",
      fullLabel: "Quotation Track",
      button: "F11",
    },
    {
      id: "f12",
      component: "Transit",
      label: "Transit",
      fullLabel: "Transit",
      button: "F12",
    },
  ];

  const handleButtonClick = (button) => {
    if (!selectedProduct) {
      alert("Please select a product first");
      return;
    }
    onButtonClick(button);
    setIsOpen(false);
  };

  return (
    <div className="relative">
      <button
        onClick={() => setIsOpen(!isOpen)}
        disabled={!selectedProduct}
        className={`inline-flex items-center gap-2 px-3 py-2 rounded-lg text-sm font-medium transition-all duration-200 ${
          selectedProduct
            ? "bg-green-50 text-green-700 border border-green-200 hover:bg-green-100"
            : "bg-gray-50 text-gray-400 border border-gray-200 cursor-not-allowed"
        }`}
      >
        Actions
        <ChevronDown
          className={`w-4 h-4 transition-transform ${
            isOpen ? "rotate-180" : ""
          }`}
        />
      </button>

      {/* Dropdown Menu */}
      {isOpen && selectedProduct && (
        <div className="absolute top-full left-0 mt-1 w-56 bg-white border border-gray-200 rounded-lg shadow-lg z-50 max-h-80 overflow-y-auto">
          <div className="py-1">
            {buttons.map((button) => (
              <button
                key={button.id}
                onClick={() => handleButtonClick(button)}
                className="w-full px-4 py-2 text-left text-sm text-gray-700 hover:bg-gray-100 hover:text-gray-900 flex items-center justify-between group transition-colors"
              >
                <span>{button.fullLabel}</span>
                <span className="bg-blue-600 text-white px-1.5 py-0.5 rounded text-xs font-bold  ">
                  {button.button}
                </span>
              </button>
            ))}
          </div>
        </div>
      )}

      {/* Click outside to close */}
      {isOpen && (
        <div className="fixed inset-0 z-40" onClick={() => setIsOpen(false)} />
      )}
    </div>
  );
};
export default ProductsActionsDropdown;
