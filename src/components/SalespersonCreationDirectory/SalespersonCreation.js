import React, { useState } from "react";

const SalespersonCreation = () => {
  const [formData, setFormData] = useState([]);

  const handleChange = (field, value) => {
    setFormData({ ...formData, [field]: value });
  };

  return (
    <div className="mx-4">
      <h2 className="text-xl text-gray-800 ">Salesperson Creation Dashboard</h2>

      <div className="grid grid-cols-3 gap-8 space-y-2">
          <div>
            <label className="block text-xs text-gray-600  my-2  ">
              Salesperson ID
            </label>

            <input
              value={formData.salespersonID || ""}
              onChange={(e) => handleChange("salespersonID", e.target.value)}
              className={`placeholder-gray-400 w-full px-3 py-2 text-sm rounded border bg-gray-100 border-gray-200 
                `}
              placeholder="Salesperson ID"
            />
          </div>

            {/* Monthly Target */}
            <div>
              <label className="block text-xs text-gray-600 my-2">
                Monthly Target
              </label>
              <input
                type="number"
                value={formData.monthlyTarget || ""}
                onChange={(e) => handleChange("monthlyTarget", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded border bg-gray-100 border-gray-200"
                placeholder="Monthly Target"
              />
            </div>

            {/* Name */}
            <div>
              <label className="block text-xs text-gray-600 my-2">Name</label>
              <input
                value={formData.name || ""}
                onChange={(e) => handleChange("name", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded border bg-gray-100 border-gray-200"
                placeholder="Name"
              />
            </div>

            {/* Default Department */}
            <div>
              <label className="block text-xs text-gray-600 my-2">
                Default Department
              </label>
              <input
                value={formData.defaultDepartment || ""}
                onChange={(e) =>
                  handleChange("defaultDepartment", e.target.value)
                }
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded border bg-gray-100 border-gray-200"
                placeholder="Default Department"
              />
            </div>

            {/* Default Location */}
            <div>
              <label className="block text-xs text-gray-600 my-2">
                Default Location
              </label>
              <input
                value={formData.defaultLocation || ""}
                onChange={(e) =>
                  handleChange("defaultLocation", e.target.value)
                }
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded border bg-gray-100 border-gray-200"
                placeholder="Default Location"
              />
            </div>

            {/* Account */}
            <div>
              <label className="block text-xs text-gray-600 my-2">
                Account
              </label>
              <input
                value={formData.account || ""}
                onChange={(e) => handleChange("account", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded border bg-gray-100 border-gray-200"
                placeholder="Account"
              />
            </div>

            {/* Email */}
            <div>
              <label className="block text-xs text-gray-600 my-2">Email</label>
              <input
                type="email"
                value={formData.email || ""}
                onChange={(e) => handleChange("email", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded border bg-gray-100 border-gray-200"
                placeholder="Email"
              />
            </div>

            {/* Mobile No */}
            <div>
              <label className="block text-xs text-gray-600 my-2">
                Mobile No
              </label>
              <input
                type="tel"
                value={formData.mobileNo || ""}
                onChange={(e) => handleChange("mobileNo", e.target.value)}
                className="placeholder-gray-400 w-full px-3 py-2 text-sm rounded border bg-gray-100 border-gray-200"
                placeholder="Mobile No"
              />
            </div>
          </div>

    </div>
  );
};

export default SalespersonCreation;
