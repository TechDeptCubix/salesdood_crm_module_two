import React, { useState } from 'react';
import { TextField, InputAdornment, IconButton } from '@mui/material';
import { Search } from 'lucide-react';

export default function ProductionForm() {
  const [productionData, setProductionData] = useState({
    productionNumber: 'PRD-001',
    date: new Date().toISOString().split("T")[0],
    estimationNumber: '',
    woNo: '',
    productCode: '',
    productDescription: '',
    productionQty: '',
    unitCost: '',
    crAccount: '',
    drAccount: '',
    trackHistoryCode: '',
    trackId: ''
  });

  const handleFieldChange = (field, value) => {
    setProductionData(prev => ({
      ...prev,
      [field]: value
    }));
  };

  return (
    <div className="p-6 bg-white rounded-lg">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 mt-4">
        {/* Section 1 - Production Info */}
        <div className="lg:col-span-4 col-span-1 flex flex-col gap-4">
          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-2 flex-shrink-0">
              <span className="text-sm text-gray-600">Production No:</span>
              <span className="text-red-500 font-semibold">
                {productionData.productionNumber}
              </span>
            </div>
          </div>

          <TextField
            label="Date"
            type="date"
            variant="outlined"
            size="small"
            value={productionData.date}
            onChange={(e) => handleFieldChange('date', e.target.value)}
            InputLabelProps={{ shrink: true }}
            fullWidth
          />

          <div className="p-3 bg-gray-100 flex justify-between rounded-lg">
            <div>
              <span className="text-sm text-gray-600">Credit A/C:</span>{" "}
              <span className="font-bold text-orange-600">
                {productionData.crAccount || "######"}
              </span>
            </div>
            <div>
              <span className="text-sm text-gray-600">Debit A/C:</span>
              <span className="font-bold text-green-600">
                {productionData.drAccount || "#####"}
              </span>
            </div>
          </div>
        </div>

        {/* Section 2 - Estimation & WO */}
        <div className="lg:col-span-4 col-span-1 flex flex-col gap-4">
          <TextField
            label="Estimation Number"
            variant="outlined"
            size="small"
            value={productionData.estimationNumber}
            onChange={(e) => handleFieldChange('estimationNumber', e.target.value)}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    sx={{ padding: 0.3 }}
                  >
                    <Search className="text-gray-500" size={16} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="WO No"
            variant="outlined"
            size="small"
            value={productionData.woNo}
            onChange={(e) => handleFieldChange('woNo', e.target.value)}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    sx={{ padding: 0.3 }}
                  >
                    <Search className="text-gray-500" size={16} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Product Code"
            variant="outlined"
            size="small"
            value={productionData.productCode}
            onChange={(e) => handleFieldChange('productCode', e.target.value)}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    sx={{ padding: 0.3 }}
                  >
                    <Search className="text-gray-500" size={16} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Product Description"
            variant="outlined"
            size="small"
            value={productionData.productDescription}
            onChange={(e) => handleFieldChange('productDescription', e.target.value)}
            fullWidth
            multiline
            rows={2}
          />
        </div>

        {/* Section 3 - Production Details & Tracking */}
        <div className="lg:col-span-4 col-span-1 flex flex-col gap-4">
          <div className="flex gap-4">
            <TextField
              label="Production Qty"
              variant="outlined"
              size="small"
              type="number"
              value={productionData.productionQty}
              onChange={(e) => handleFieldChange('productionQty', e.target.value)}
              fullWidth
            />
            <TextField
              label="Unit Cost"
              variant="outlined"
              size="small"
              type="number"
              value={productionData.unitCost}
              onChange={(e) => handleFieldChange('unitCost', e.target.value)}
              fullWidth
            />
          </div>

          <TextField
            label="Track History Code"
            variant="outlined"
            size="small"
            value={productionData.trackHistoryCode}
            onChange={(e) => handleFieldChange('trackHistoryCode', e.target.value)}
            fullWidth
            InputProps={{
              endAdornment: (
                <InputAdornment position="end">
                  <IconButton
                    size="small"
                    sx={{ padding: 0.3 }}
                  >
                    <Search className="text-gray-500" size={16} />
                  </IconButton>
                </InputAdornment>
              ),
            }}
          />

          <TextField
            label="Track ID"
            variant="outlined"
            size="small"
            value={productionData.trackId}
            onChange={(e) => handleFieldChange('trackId', e.target.value)}
            fullWidth
          />

          <div className="flex gap-4">
            <TextField
              label="CR Account"
              variant="outlined"
              size="small"
              value={productionData.crAccount}
              onChange={(e) => handleFieldChange('crAccount', e.target.value)}
              fullWidth
            />
            <TextField
              label="DR Account"
              variant="outlined"
              size="small"
              value={productionData.drAccount}
              onChange={(e) => handleFieldChange('drAccount', e.target.value)}
              fullWidth
            />
          </div>
        </div>
      </div>

      {/* Summary Display */}
      <div className="mt-6 p-4 bg-gray-50 rounded-lg">
        <h3 className="text-sm font-semibold text-gray-700 mb-2">Production Summary</h3>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-3 text-xs">
          <div>
            <span className="text-gray-600">Production No:</span>
            <p className="font-semibold">{productionData.productionNumber}</p>
          </div>
          <div>
            <span className="text-gray-600">Product Code:</span>
            <p className="font-semibold">{productionData.productCode || '-'}</p>
          </div>
          <div>
            <span className="text-gray-600">Quantity:</span>
            <p className="font-semibold">{productionData.productionQty || '-'}</p>
          </div>
          <div>
            <span className="text-gray-600">Unit Cost:</span>
            <p className="font-semibold">{productionData.unitCost || '-'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}