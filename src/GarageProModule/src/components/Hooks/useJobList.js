import axios from "axios";
import { useEffect, useState } from "react";
import { BASE_URL, companyCode } from "../databaseName";

const useJobList = (onJobListCountChange) => {
  const [jobList, setJobList] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    fetchJobList();
  }, [onJobListCountChange]);

  const fetchJobList = async () => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/JobCard/${companyCode}?mode=JOBLIST&deptno=HO&JobNo=NA&searchKey=NA`
      );
      console.log("response.data:", response.data);
      setJobList(response.data);
      const jobCount = response.data.length;

      if (onJobListCountChange) {
        onJobListCountChange(jobCount);
      }
    } catch (err) {
      setError(err);
      console.log("error while fetchin jobcards", err);
    } finally {
      setLoading(false);
    }
  };


  return { jobList, loading, error };
};

export default useJobList;
