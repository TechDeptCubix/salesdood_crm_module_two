import { useEffect, useState } from "react";
import { COMPANY_CODE } from "../../utils/constants";

export default function AssetRegisterList() {
  const [assets, setAssets] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedAsset, setSelectedAsset] = useState(null);

  useEffect(() => {
    fetchAssets();
  }, []);

  const fetchAssets = async () => {
    try {

      let API_PATHS = localStorage.getItem("apiPaths")
      ? JSON.parse(localStorage.getItem("apiPaths"))
      : "-";

    const BASE_URL =
      API_PATHS[0]?.API_CONFIG || "https://cubixweberp.com:213";

      const res = await fetch(`${BASE_URL}/api/cpayscount/${COMPANY_CODE}/assetlist/-/-`);
      const data = await res.json();
      setAssets(data);
    } catch (error) {
      console.error("API Error", error);
    } finally {
      setLoading(false);
    }
  };

 

  return (
    <div className="p-6">
      {/* Header */}
      <div className="sm:flex sm:items-center sm:justify-between mb-6">
        <div>
          <h1 className="text-xl font-semibold text-gray-900">
            Asset Catalogue
          </h1>
          <p className="mt-1 text-sm text-gray-500">
            List of all registered assets
          </p>
        </div>

        <button
          className="mt-4 sm:mt-0 inline-flex items-center rounded-md bg-indigo-600 px-4 py-2 text-sm font-medium text-white shadow hover:bg-indigo-700"
          onClick={() => alert("Navigate to Add Asset")}
        >
          + Add New Asset
        </button>
      </div>

      {/* Table */}
      <div className="overflow-x-auto rounded-lg border border-gray-200">
        <table className="min-w-full divide-y divide-gray-200 text-sm">
          <thead className="bg-gray-50">
            <tr>
              {[
                "Asset No",
                "Reg Date",
                "Barcode",
                "Category",
                "Asset Name",
                "Short Name",
                "Custodian",
                "Purchased On",
                "Supplier",
                "Purchase Value",
                "Voucher No",
                "Action",
              ].map((head) => (
                <th
                  key={head}
                  className="px-4 py-3 text-left font-medium text-gray-500 uppercase tracking-wide"
                >
                  {head}
                </th>
              ))}
            </tr>
          </thead>

          <tbody className="divide-y divide-gray-100 bg-white">
            {loading ? (
              <tr>
                <td colSpan="12" className="text-center py-6 text-gray-500">
                  Loading...
                </td>
              </tr>
            ) : (
              assets.map((asset, index) => (
                <tr key={index} className="hover:bg-gray-50">
                  <td className="px-4 py-2">{asset.assetNo}</td>
                  <td className="px-4 py-2">{asset.regDate}</td>
                  <td className="px-4 py-2">{asset.barcode}</td>
                  <td className="px-4 py-2">{asset.category}</td>
                  <td className="px-4 py-2 font-medium text-gray-900">
                    {asset.assetName}
                  </td>
                  <td className="px-4 py-2">{asset.shortName}</td>
                  <td className="px-4 py-2">{asset.custodian}</td>
                  <td className="px-4 py-2">{asset.purchasedOn}</td>
                  <td className="px-4 py-2">{asset.supplier}</td>
                  <td className="px-4 py-2">
                    {asset.purchaseValue}
                  </td>
                  <td className="px-4 py-2">{asset.voucherNo}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => setSelectedAsset(asset)}
                      className="text-indigo-600 hover:text-indigo-900 font-medium"
                    >
                      View
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* DETAILS MODAL */}
      {selectedAsset && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/40">
          <div className="bg-white rounded-lg shadow-xl max-w-lg w-full p-6">
            <h3 className="text-lg font-semibold text-gray-900 mb-4">
              Asset Details
            </h3>

            <div className="grid grid-cols-2 gap-4 text-sm">
              {Object.entries(selectedAsset).map(([key, value]) => (
                <div key={key}>
                  <p className="text-gray-500 capitalize">{key}</p>
                  <p className="font-medium text-gray-900">{value}</p>
                </div>
              ))}
            </div>

            <div className="mt-6 flex justify-end">
              <button
                onClick={() => setSelectedAsset(null)}
                className="rounded-md bg-gray-100 px-4 py-2 text-sm font-medium hover:bg-gray-200"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
