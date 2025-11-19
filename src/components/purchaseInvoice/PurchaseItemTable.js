import React, { useState } from "react";
import { DataGrid } from "@mui/x-data-grid";
import { Button, Box, MenuItem } from "@mui/material";

const PurchaseItemsTable = () => {
  const [rows, setRows] = useState([
    {
      id: 1,
      Code: "",
      Description: "",
      Locn: "",
      Unit: "",
      Qty: 0,
      UnitCost: 0,
      UnitBCCost: 0,
      Amount: 0,
      OthCost: 0,
      Vat: 0,
      Vatamt: 0,
      MastInfo: "",
      Pono: "",
      Total: 0,
      OEM: "",
      Group: "",
      Disc: 0,
      Salesperson: "",
      Remarks: "",
      DCP: 0,
    },
  ]);
  const [selectedIds, setSelectedIds] = useState([]);

  const calculateRow = (row) => {
    const qty = parseFloat(row.Qty) || 0;
    const unitCost = parseFloat(row.UnitCost) || 0;
    const othCost = parseFloat(row.OthCost) || 0;
    const vat = parseFloat(row.Vat) || 0;

    const amount = qty * unitCost;
    const vatamt = (amount * vat) / 100;
    const total = amount + othCost + vatamt;

    return {
      ...row,
      Amount: parseFloat(amount.toFixed(2)),
      Vatamt: parseFloat(vatamt.toFixed(2)),
      Total: parseFloat(total.toFixed(2)),
    };
  };

  const columns = [
    { field: "id", headerName: "Slno", width: 80, type: "number" },
    {
      field: "Code",
      headerName: "Code",
      width: 130,
      editable: true,
    },
    {
      field: "Description",
      headerName: "Description",
      width: 200,
      editable: true,
    },
    {
      field: "Locn",
      headerName: "Locn",
      width: 110,
      editable: true,
      type: "singleSelect",
      valueOptions: ["STORE-A", "STORE-B", "STORE-C"],
    },
    {
      field: "Unit",
      headerName: "Unit",
      width: 90,
      editable: true,
      type: "singleSelect",
      valueOptions: ["PCS", "KG", "LTR", "MTR"],
    },
    {
      field: "Qty",
      headerName: "Qty",
      width: 100,
      type: "number",
      editable: true,
    },
    {
      field: "UnitCost",
      headerName: "Unit Cost",
      width: 130,
      type: "number",
      editable: true,
    },
    {
      field: "UnitBCCost",
      headerName: "Unit BCCost",
      width: 140,
      type: "number",
      editable: true,
    },
    {
      field: "Amount",
      headerName: "Amount",
      width: 120,
      type: "number",
      editable: false,
      valueGetter: (params) => {
        if (!params.row) return 0;
        const qty = parseFloat(params.row.Qty) || 0;
        const unitCost = parseFloat(params.row.UnitCost) || 0;
        return parseFloat((qty * unitCost).toFixed(2));
      },
    },
    {
      field: "OthCost",
      headerName: "Oth.Cost",
      width: 110,
      type: "number",
      editable: true,
    },
    {
      field: "Vat",
      headerName: "Vat%",
      width: 100,
      type: "number",
      editable: true,
    },
    {
      field: "Vatamt",
      headerName: "Vatamt",
      width: 110,
      type: "number",
      editable: false,
      valueGetter: (params) => {
        if (!params.row) return 0;
        const qty = parseFloat(params.row.Qty) || 0;
        const unitCost = parseFloat(params.row.UnitCost) || 0;
        const vat = parseFloat(params.row.Vat) || 0;
        const amount = qty * unitCost;
        return parseFloat(((amount * vat) / 100).toFixed(2));
      },
    },
    {
      field: "MastInfo",
      headerName: "MastInfo",
      width: 150,
      editable: true,
    },
    {
      field: "Pono",
      headerName: "Pono",
      width: 110,
      editable: true,
    },
    {
      field: "Total",
      headerName: "Total",
      width: 120,
      type: "number",
      editable: false,
      valueGetter: (params) => {
        if (!params.row) return 0;
        const qty = parseFloat(params.row.Qty) || 0;
        const unitCost = parseFloat(params.row.UnitCost) || 0;
        const othCost = parseFloat(params.row.OthCost) || 0;
        const vat = parseFloat(params.row.Vat) || 0;
        const amount = qty * unitCost;
        const vatamt = (amount * vat) / 100;
        return parseFloat((amount + othCost + vatamt).toFixed(2));
      },
    },
    {
      field: "OEM",
      headerName: "OEM",
      width: 110,
      editable: true,
    },
    {
      field: "Group",
      headerName: "Group",
      width: 110,
      editable: true,
      type: "singleSelect",
      valueOptions: ["GROUP-A", "GROUP-B", "GROUP-C"],
    },
    {
      field: "Disc",
      headerName: "Disc%",
      width: 100,
      type: "number",
      editable: true,
    },
    {
      field: "Salesperson",
      headerName: "Salesperson",
      width: 150,
      editable: true,
    },
    {
      field: "Remarks",
      headerName: "Remarks",
      width: 200,
      editable: true,
    },
    {
      field: "DCP",
      headerName: "DCP",
      width: 100,
      type: "number",
      editable: true,
    },
  ];

  const addRow = () => {
    const newId = rows.length > 0 ? Math.max(...rows.map((r) => r.id)) + 1 : 1;
    setRows([
      ...rows,
      {
        id: newId,
        Code: "",
        Description: "",
        Locn: "",
        Unit: "",
        Qty: 0,
        UnitCost: 0,
        UnitBCCost: 0,
        Amount: 0,
        OthCost: 0,
        Vat: 0,
        Vatamt: 0,
        MastInfo: "",
        Pono: "",
        Total: 0,
        OEM: "",
        Group: "",
        Disc: 0,
        Salesperson: "",
        Remarks: "",
        DCP: 0,
      },
    ]);
  };

  const removeSelected = () => {
    setRows((prevRows) =>
      prevRows.filter((row) => !selectedIds.includes(row.id))
    );
    setSelectedIds([]);
  };

  const processRowUpdate = (newRow) => {
    const updatedRow = calculateRow(newRow);
    setRows((prevRows) =>
      prevRows.map((row) => (row.id === updatedRow.id ? updatedRow : row))
    );
    return updatedRow;
  };

  return (
    <Box className="bg-white border border-gray-200 rounded-lg shadow-sm w-full">
      <Box sx={{ width: "100%" }}>
        <DataGrid
          rows={rows}
          columns={columns}
          checkboxSelection
          disableRowSelectionOnClick
          pageSizeOptions={[5, 10, 20]}
          processRowUpdate={processRowUpdate}
          onProcessRowUpdateError={(error) => console.error(error)}
          onRowSelectionModelChange={(newSelection) => {
            setSelectedIds(newSelection);
          }}
          rowHeight={38}
          hideFooter
          sx={{
            "& .MuiDataGrid-cell:focus": {
              outline: "none",
            },
            "& .MuiDataGrid-cell:focus-within": {
              outline: "2px solid #4f46e5",
            },
            "& .MuiDataGrid-columnHeader:focus": {
              outline: "none",
            },
          }}
        />
      </Box>

      <div className="flex justify-end items-center gap-2 p-2 border-t border-gray-200">
        <Button
          variant="outlined"
          color="error"
          disabled={selectedIds.length === 0}
          onClick={removeSelected}
          sx={{
            textTransform: "none",
            borderColor: "#dc2626",
            color: "#dc2626",
            "&:hover": { backgroundColor: "#fee2e2", borderColor: "#b91c1c" },
          }}
        >
          Remove Selected
        </Button>
        <Button
          variant="contained"
          color="primary"
          onClick={addRow}
          sx={{
            textTransform: "none",
            backgroundColor: "#4f46e5",
            "&:hover": { backgroundColor: "#4338ca" },
          }}
        >
          Add Row
        </Button>
      </div>
    </Box>
  );
};

export default PurchaseItemsTable;
