import { useSearchParams } from "react-router-dom";
import ReportViewer from "./ReportViewer"; // Adjust import path if needed

export default function ReportViewerScreen() {

    console.log("templateUrl ReportViewerScreen")

  const [searchParams] = useSearchParams();

  // Extract query parameters from URL
  const company = searchParams.get("company"); // "sunrisedxb"
  const path = searchParams.get("path");       // "StockReport.mrt"

  // 1. Determine where your .mrt files are stored:
  // If located in public/StockReport.mrt:
  const templateUrl = "https://cubixweberp.com:408" + "/Reports/sunrisedxb" +  (path ? `/${path}`: null) ;

  
  console.log("templateUrl ---> main parent ", templateUrl)
  
  // If located in public/reports/StockReport.mrt, use:
  // const templateUrl = path ? `/reports/${path}` : null;

  if (!path) {
    return (
      <div style={{ padding: "20px", color: "red" }}>
        Missing report path parameter in URL.
      </div>
    );
  }

  return (
    <div style={{ padding: "10px" }}>
      <div style={{ marginBottom: "10px", fontSize: "14px", color: "#555" }}>
        <strong>Company:</strong> {company} | <strong>Report:</strong> {path}
      </div>

      {/* Pass constructed templateUrl down to ReportViewer */}
      <ReportViewer templateUrl={templateUrl} />
    </div>
  );
}