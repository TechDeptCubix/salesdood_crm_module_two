// src/components/ReportViewer.jsx

import { useEffect, useRef } from "react";
import { Stimulsoft } from "stimulsoft-reports-js/Scripts/stimulsoft.viewer";

Stimulsoft.Base.StiLicense.key =
  "6vJhGtLLLz2GNviWmUTrhSqnOItdDwjBylQzQcAOiHnnuSa/itHG9ZffWfyXrK+edVz53z6byzBGGssJBg6eEdkDX0" +
  "BbOscqUNlZtwtGeTlf4fRHCK7WHgUp5Yj3V5ByQTYPru6CRj0JjcUIBkNNAY2RV8SMXU9KAnRTepgLUsTg/xh73Av7" +
  "GIJLitrXQvN3U0+6ZT5xEnJhz+UsaFByuVeW03x79B/+KSXTtlH5SdTRjuCs7YUSHa9F3tg+cpl1dZkV2I6mEG4dTc" +
  "MQJqlmSpyy283h+RYb9uX6ekeW4Vcx8O+vdc8fzIAD9dbseectGyntv7H+Z/LbMH5zw8Dg/JZCdGWRozSAuUPSdKUY" +
  "sjwJh84z3gtnyxIzl0HBgyv3aEsf8NUSelXvs15rMF0+DBnOl4F332Ln402s4XSuc9E+fYZ0YHD1QZK3CBpJJv2vvy" +
  "LJnj6/UaYUJXL14PjVs/7IQ3ViBlpxTivAXx35aTq6v4nNbjfetHEYeht6UhVAKSvmamVown/uYnZ7tkHzVCn+y85Z" +
  "Zv2u+PnuHuq3lUmJfLgvvjl4Y9iwGlxUADYk";

const HOST_ID = "stimulsoft-viewer-host";

export default function ReportViewer({ templateUrl, dataName = "Data", data }) {

  const hostRef = useRef(null);

  console.log("inside ReportViewer templateUrl ", templateUrl)

  
  


  useEffect(() => {
    if (!templateUrl) return;

    let isMounted = true;

    async function loadReport() {
      try {
        // Fetch the report template over HTTP using modern async fetch
        const response = await fetch(templateUrl);
        if (!response.ok) {
          throw new Error(`Failed to load template: ${response.status} ${response.statusText}`);
        }

        const templateContent = await response.text();
        if (!isMounted) return;

        const options = new Stimulsoft.Viewer.StiViewerOptions();
        options.appearance.scrollbarsMode = true;
        options.height = "calc(100vh - 90px)"; 
        options.toolbar.showAboutButton = false;

        const viewer = new Stimulsoft.Viewer.StiViewer(options, "StiViewer", false);
        const report = new Stimulsoft.Report.StiReport();

        // Load string content directly instead of triggering a synchronous XHR file load
        report.load(templateContent);

        if (Array.isArray(data)) {
          const dataSet = new Stimulsoft.System.Data.DataSet(dataName);
          dataSet.readJson({ [dataName]: data });
          report.regData(dataName, dataName, dataSet);
        }

        viewer.report = report;
        viewer.renderHtml(HOST_ID);
      } catch (err) {
        console.error("Error loading Stimulsoft report:", err);
      }
    }

    loadReport();

    return () => {
      isMounted = false;
      if (hostRef.current) hostRef.current.innerHTML = "";
    };
  }, [templateUrl, dataName, data]);

  return <div id={HOST_ID} ref={hostRef} style={{ minHeight: 700 }} />;
}