import ReportViewer from "./ReportViewer";

function ReportsList() {
  const sampleData = [
    { id: 1, name: "Item A", amount: 100 },
    { id: 2, name: "Item B", amount: 200 }
  ];

  return (
    <div>
      <h1>Report Viewer</h1>
      <ReportViewer 
        templateUrl="https://api.example.com/reports/template.mrt"
        dataName="Data"
        data={sampleData}
      />
    </div>
  );
}

export default ReportsList;