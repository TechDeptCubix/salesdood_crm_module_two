import React, { useState } from "react";
import { pdf } from "@react-pdf/renderer";
import { PDFDownloadLink } from "@react-pdf/renderer";

// TABLE COMPONENTS
import SalesTableGrouped from "./SalesTableGrouped";
import SalesTableFlatCASH from "./SalesTableFlatCASH";
import SalesTableMonthly from "./SalesTableMonthly";
import SalesTableAggregated from "./SalesTableAggregated";
import SalesTableDefault from "./SalesTableDefault";

// PDF COMPONENTS
import SalesTableGroupedPDF from "./SalesTableGroupedPDF";
import SalesTableAggregatedPDF from "./SalesTableAggregatedPDF";
import SalesTableMonthlyPDF from "./SalesTableMonthlyPDF";
import SalesTableFlatCASHPDF from "./SalesTableFlatCASHPDF";
import SalesTableDefaultPDF from "./SalesTableDefaultPDF";

const ReportDownloadButton = ({
    currentSelectedModeObject,
    filteredRows,
    grandColumnTotals,
    clientDetails,
}) => {

    const [ready, setReady] = useState(false);

    const ReportTableMap = {
        SALESLIST: SalesTableGrouped,
        SALESLISTWITHRET: SalesTableGrouped,
        RETURNLIST: SalesTableGrouped,
        SALESLIST_MINUS: SalesTableGrouped,

        SALESLIST_CASH: SalesTableFlatCASH,
        SALESLIST_CREDIT: SalesTableFlatCASH,
        RETURNLIST_CASH: SalesTableFlatCASH,
        RETURNLIST_CREDIT: SalesTableFlatCASH,

        SALES_MONTH: SalesTableMonthly,
        GROUP_MONTH: SalesTableMonthly,
        SGROUP_MONTH: SalesTableMonthly,
        CATEG_MONTH: SalesTableMonthly,
        ITEM_MONTH_QTY: SalesTableMonthly,
        ITEM_MONTH_VALUE: SalesTableMonthly,

        SALES_ITEMWISE: SalesTableAggregated,
        SALES_ITEMWISE_RET: SalesTableAggregated,
        SALES_CUSTOMER: SalesTableAggregated,
        SALES_SALESMAN: SalesTableAggregated,
        SALES_GROUP: SalesTableAggregated,
        SALES_CATEGORY: SalesTableAggregated,
        SALES_DEPT: SalesTableAggregated,
        RETURN_ITEMWISE: SalesTableAggregated,
        SALES_ITEMWISE_MINUS: SalesTableAggregated,
        SALES_DEPT_GROUP: SalesTableAggregated,
        SALES_DEPT_SGROUP: SalesTableAggregated,
        SALES_SMAN_GROUP: SalesTableAggregated,
        SALES_SMAN_SGROUP: SalesTableAggregated,
        SALES_SMAN_CATEG: SalesTableAggregated,
        SALES_CUSTOMERGROUP: SalesTableAggregated,

        SALES_DEPT_TRANS: SalesTableDefault,
        DAILY_MOVEMENT: SalesTableDefault,
    };

    const PDFMap = {
        SalesTableGrouped: SalesTableGroupedPDF,
        SalesTableFlatCASH: SalesTableFlatCASHPDF,
        SalesTableMonthly: SalesTableMonthlyPDF,
        SalesTableAggregated: SalesTableAggregatedPDF,
        SalesTableDefault: SalesTableDefaultPDF,
    };

    const mode = currentSelectedModeObject?.value;
    const Component = ReportTableMap[mode];
    const PDFComponent = PDFMap[Component?.name];

    if (!PDFComponent) return <button disabled>PDF Not Available</button>;

    const fileName = `SalesReport_${mode}_${Date.now()}.pdf`;

    return (
        <>
            {!ready && (
                <button onClick={() => setReady(true)}>
                    Download PDF Report
                </button>
            )}

            {ready && (
                <PDFDownloadLink
                    document={
                        <PDFComponent
                            rows={filteredRows ?? []}
                            grandColumnTotals={grandColumnTotals ?? {}}
                            clientDetails={clientDetails ?? {}}
                        />
                    }
                    fileName={fileName}
                >
                    {({ loading }) =>
                        <button disabled={loading}>
                            {loading ? "Preparing PDF..." : "Click to Download"}
                        </button>
                    }
                </PDFDownloadLink>
            )}
        </>
    );
};

export default ReportDownloadButton