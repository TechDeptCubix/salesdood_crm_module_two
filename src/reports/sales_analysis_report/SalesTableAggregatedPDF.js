import React from 'react';
// Imports only from core @react-pdf/renderer
import { Document, Page, Text, View, StyleSheet } from '@react-pdf/renderer';

// --- Helper Functions ---

const formatNumber = (val) => 
    Number(val || 0).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

const isNumericHeader = (header) => {
    // Explicitly check for and exclude non-numeric keys that might contain 'SALES' or 'AMOUNT'
    if (header.toUpperCase().includes('SALES_PERSON') || header.toUpperCase().includes('SALESPERSON')) {
        return false;
    }
    
    // Check if it contains common numeric keywords
    return ['AMT', 'COMMISSION', 'SALES', 'RETURN', 'VAT', 'TOTAL', '%', 'QTY'].some(s => header.toUpperCase().includes(s));
};

const formatHeaderKey = (key) => key.replace(/([A-Z])/g, ' $1').trim().toUpperCase();

// --- Stylesheet for PDF Component ---

const styles = StyleSheet.create({
    page: {
        flexDirection: 'column',
        backgroundColor: '#ffffff',
        padding: 20,
        fontFamily: 'Helvetica', 
        fontSize: 9, 
    },
    title: {
        fontSize: 16,
        marginBottom: 10,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    table: {
        display: 'flex',
        width: 'auto',
        borderStyle: 'solid',
        borderWidth: 1,
        borderRightWidth: 0,
        borderBottomWidth: 0,
    },
    tableRow: {
        margin: 'auto',
        flexDirection: 'row',
        height: 18, 
        borderBottomColor: '#ccc',
        borderBottomWidth: 0.5,
    },
    tableHeader: {
        backgroundColor: '#e9e9e9', 
        borderBottomWidth: 1.5,
        borderBottomColor: '#000',
        fontWeight: 'bold',
        height: 25,
    },
    columnHeader: {
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        padding: 5,
        textAlign: 'center',
        fontWeight: 'bold',
    },
    detailCell: {
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        padding: 3,
        overflow: 'hidden',
    },
    numericCell: {
        textAlign: 'right',
    },
    grandTotalRow: {
        backgroundColor: '#b3b3b3',
        borderTopWidth: 2,
        borderTopColor: '#000',
        height: 25,
        fontWeight: 'bold',
        flexDirection: 'row',
    },
    grandTotalCell: {
        padding: 5,
        borderStyle: 'solid',
        borderWidth: 1,
        borderLeftWidth: 0,
        borderTopWidth: 0,
        fontSize: 10,
        fontWeight: 'bold',
    },
    emptyData: {
        padding: 10,
        textAlign: 'center',
        color: 'gray',
    }
});


// --- The PDF Component ---

export const SalesTableAggregatedPDF = ({ rows, grandColumnTotals, descriptiveColumnKey }) => {
    
    // 1. Safety Check and Early Exit
    if (!rows || rows.length === 0 || !rows[0]) {
        return (
            <Document title="Aggregated Sales Analysis Report">
                <Page size="A4" style={styles.page} orientation="landscape">
                    <Text style={styles.emptyData}>No sales data found for the selected filters.</Text>
                </Page>
            </Document>
        );
    }
    
    // 2. Dynamic Column Determination
    const allKeys = Object.keys(rows[0]);
    // Filter out internal keys and the descriptive key for the dynamic columns
    const displayKeys = allKeys.filter(key =>
        !['isGroupHeader', 'isSubHeader', 'isSubSubHeader', 'totalAmount', 'totalAmountExclVAT'].includes(key)
        && key !== descriptiveColumnKey
    );

    // 3. Prepare Final Keys and Widths
    const headerKeys = [descriptiveColumnKey, ...displayKeys];
    const totalColumns = headerKeys.length;
    
    // Descriptive column width (e.g., 20%)
    const descriptiveWidth = 20; 
    // Remaining columns share the remaining width (80%)
    const dynamicWidth = (totalColumns > 1) ? (100 - descriptiveWidth) / (totalColumns - 1) : 100;
    
    // Array of column widths (percentages)
    const columnWidths = headerKeys.map((key, index) => 
        index === 0 ? descriptiveWidth : dynamicWidth
    );

    const totalValueKeys = Object.keys(grandColumnTotals || {});

    // --- Renderer Functions ---

    const renderHeader = () => (
        <View style={[styles.tableRow, styles.tableHeader]} fixed>
            {headerKeys.map((key, index) => (
                <Text 
                    key={key} 
                    style={[
                        styles.columnHeader, 
                        { width: `${columnWidths[index]}%` },
                        isNumericHeader(key) ? styles.numericCell : {}
                    ]}
                >
                    {formatHeaderKey(key)}
                </Text>
            ))}
        </View>
    );

    const renderRow = (row, index) => (
        <View key={`agg-row-${index}`} style={styles.tableRow} wrap={false}>
            {headerKeys.map((key, index) => {
                const isNumeric = isNumericHeader(key);
                const content = row[key];

                return (
                    <Text 
                        key={key} 
                        style={[
                            styles.detailCell, 
                            { width: `${columnWidths[index]}%` }, 
                            isNumeric ? styles.numericCell : {}
                        ]}
                    >
                        {isNumeric ? formatNumber(content) : content}
                    </Text>
                );
            })}
        </View>
    );

    const renderFooter = () => {
        if (!totalValueKeys.length || !grandColumnTotals) return null;

        // Calculate the combined width for the "GRAND TOTAL:" label cell
        const descriptiveSpanWidth = columnWidths.slice(0, totalColumns - totalValueKeys.length).reduce((a, b) => a + b, 0);

        return (
            <View style={[styles.grandTotalRow]} fixed>
                {/* Grand Total Label Cell (Spanning non-value columns) */}
                <Text style={[styles.grandTotalCell, { width: `${descriptiveSpanWidth}%`, textAlign: 'right' }]}>
                    GRAND TOTAL:
                </Text>

                {/* Grand Total Value Cells */}
                {totalValueKeys.map(key => (
                    <Text 
                        key={key} 
                        style={[
                            styles.grandTotalCell, 
                            styles.numericCell, 
                            { width: `${dynamicWidth}%` }
                        ]}
                    >
                        {formatNumber(grandColumnTotals[key])}
                    </Text>
                ))}
            </View>
        );
    }


    return (
        <Document title="Aggregated Sales Analysis Report">
            <Page size="A4" orientation="landscape" style={styles.page} wrap>
                <Text style={styles.title}>Aggregated Sales Analysis Report</Text>
                
                

                <View style={styles.table}>
                    {renderHeader()}
                    {/* Render all data rows */}
                    <View>
                        {rows.map(renderRow)}
                    </View>
                </View>

                {/* Footer is rendered outside the main table View for better fixed positioning */}
                {renderFooter()}

                {/* Page Numbering */}
                <Text style={{ position: 'absolute', bottom: 10, right: 20, fontSize: 7 }} fixed>
                    Page <Text render={({ pageNumber, totalPages }) => (`${pageNumber} of ${totalPages}`)} />
                </Text>
            </Page>
        </Document>
    );
};

export default SalesTableAggregatedPDF;