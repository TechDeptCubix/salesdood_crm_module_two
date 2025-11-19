// SalesTableDefault.js (Updated to show raw data)
import React from 'react';
import {
    Box, Typography, Table, TableBody, TableCell,
    TableContainer, TableHead, TableRow, TableFooter, CircularProgress
} from "@mui/material";

// Helper function to check if a header represents a numeric value (same as in parent)
const isNumericHeader = (header) => ['AMT', 'COMMISSION', 'SALES', 'RETURN', 'VAT', 'TOTAL', '%', 'AMOUNT', 'VALUE', 'QTY'].some(s => header.toUpperCase().includes(s));

const SalesTableDefault = ({ rows, mode, grandColumnTotals, loading, formatNumber }) => {

    const columns = rows.length > 0 ? Object.keys(rows[0]) : [];
    const totalColumns = columns.length;

    // Fallback display for when no data is found
    if (!loading && rows.length === 0) {
        return (
            <Box sx={{ p: 4, textAlign: 'center' }}>
                <Typography variant="subtitle1" color="textSecondary">No sales data found for the selected filters.</Typography>
                <Typography variant="caption" display="block" sx={{ mt: 1, color: '#d32f2f' }}>
                    Current Report Mode: {mode}
                </Typography>
            </Box>
        );
    }

    // Filter out internal/helper keys from columns to display
    const visibleColumns = columns.filter(key =>
        !['isGroupHeader', 'isSubHeader', 'isSubSubHeader', 'totalAmount', 'totalAmountExclVAT', 'DEPTNO', 'TYPE', 'CASHCRED'].includes(key)
    );

    // Filter grand totals to only include keys present in the visible columns
    const footerKeys = Object.keys(grandColumnTotals).filter(key => visibleColumns.includes(key));
    const descriptiveSpan = visibleColumns.length - footerKeys.length;


    const renderHeader = () => (
        <TableHead>
            <TableRow>
                {visibleColumns.map(key => (
                    <TableCell
                        key={key}
                        align={isNumericHeader(key) ? 'right' : 'left'}
                        style={{ minWidth: 100, fontWeight: 'bold' }}
                    >
                        {key}
                    </TableCell>
                ))}
            </TableRow>
        </TableHead>
    );

    const renderBody = () => (
        <TableBody>
            {rows.map((row, index) => (
                <TableRow key={`default-row-${index}`} sx={{ '&:hover': { backgroundColor: '#f5f5f5' } }}>
                    {visibleColumns.map(key => {
                        const cellValue = row[key];
                        return (
                            <TableCell
                                key={key}
                                align={isNumericHeader(key) ? 'right' : 'left'}
                            >
                                {isNumericHeader(key) ? formatNumber(cellValue) : cellValue}
                            </TableCell>
                        );
                    })}
                </TableRow>
            ))}
           
        </TableBody>
    );

    const renderFooter = () => (
        <TableFooter>
            <TableRow sx={{ backgroundColor: '#b3b3b3', borderTop: '3px double #000' }}>
                <TableCell
                    colSpan={descriptiveSpan}
                    align="right"
                    sx={{ fontWeight: 'bold', fontSize: '1.1em', padding: '8px 16px' }}
                >
                    GRAND TOTAL:
                </TableCell>
                {footerKeys.map(key => (
                    <TableCell
                        key={key}
                        align="right"
                        sx={{ fontWeight: 'bold', fontSize: '1.1em' }}
                    >
                        {formatNumber(grandColumnTotals[key])}
                    </TableCell>
                ))}
            </TableRow>
        </TableFooter>
    );


    return (
        <Box sx={{ p: 2 }}>

            <TableContainer sx={{ maxHeight: 'calc(100vh - 350px)', overflowY: 'auto', width: '100%' }}>
                <Table stickyHeader aria-label="default sales report">
                    {renderHeader()}
                    {renderBody()}
                    {rows.length > 0 && footerKeys.length > 0 && renderFooter()}
                </Table>

                {loading && (
                    <div style={{ display: "flex", justifyContent: 'center', alignItems: "center", width: "100%", height: "100%", position: "absolute", zIndex: 100, backgroundColor: "#ffffff80", top: "0px", left: "0px" }}>
                        <CircularProgress size={48} />
                    </div>
                )}

            </TableContainer>
           
        </Box>
    );
};

export default SalesTableDefault;