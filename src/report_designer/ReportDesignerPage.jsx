function ReportDesignerPage() {
    return (
      <div style={{ width: "100%", height: "100vh" }}>
        <iframe
          src="https://localhost:7027/report-designer"
          title="Report Designer"
          style={{ width: "100%", height: "100%", border: "none" }}
          allow="clipboard-write"
        />
      </div>
    );
  }
  export default ReportDesignerPage;