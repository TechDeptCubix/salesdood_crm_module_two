import * as React from "react";
import MoreVertIcon from "@mui/icons-material/MoreVert";
import DescriptionIcon from "@mui/icons-material/Description";
import PrintIcon from "@mui/icons-material/Print";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { BASE_URL, companyCode } from "../../databaseName";
import { Visibility as ViewInspectionIcon } from "@mui/icons-material";

export default function EstimationMenu({ jno }) {
  const [open, setOpen] = React.useState(false);
  const menuRef = React.useRef(null);
  const navigate = useNavigate();

  React.useEffect(() => {
    const handleClickOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const onEditEstimation = (e) => {
    e.stopPropagation();
    navigate(`${jno}/edit-estimation`);
  };

  const onPrintEstimation = (e) => {
    e.stopPropagation();
    navigate(`${jno}/download-estimation`);
  };

  const onCLickfetchInspectionData = (e) => {
    e.stopPropagation();
    fetchInspectionData(jno);
  };

  const fetchInspectionData = async (jno) => {
    try {
      const response = await axios.get(
        `${BASE_URL}/api/Search_CustomerWheels/${companyCode}?Mode=PICK_INSP&deptno=HO&SEARCH=${jno}`
      );
      const data = response.data;
      const externalInspectionCode = data[0]?.externalinsp;
      navigate(
        `/open-jobcard-detail/${jno}/choose-inspection/edit-external-inspection`,
        { state: { externalInspectionCode } }
      );
    } catch (error) {
      console.error("Error While fetching vehicle brands!", error);
    }
  };



  const options = [
    {
      text: "View Inspection",
      icon: <ViewInspectionIcon fontSize="small" />,
      handler: onCLickfetchInspectionData,
    },
    {
      text: "Edit Estimation",
      icon: <DescriptionIcon fontSize="small" />,
      handler: onEditEstimation,
    },
    {
      text: "Print Estimation",
      icon: <PrintIcon fontSize="small" />,
      handler: onPrintEstimation,
    },
  ];

  const handleClick = (e) => {
    e.stopPropagation();
    setOpen((prev) => !prev);
  };

  const handleMenuItemClick = (option, e) => {
    setOpen(false);
    option.handler && option.handler(e);
  };

  return (
    <div className="" ref={menuRef}>
      <button
        onClick={handleClick}
        className="flex items-center justify-center w-7 h-7 rounded-lg text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 transition-colors"
      >
        <MoreVertIcon sx={{ fontSize: 18 }} />
      </button>
      {open && (
        <div className="absolute right-8 top-18 z-50 w-38 rounded-xl border border-slate-200 bg-white shadow-lg ">
          {options.map((option) => (
            <button
              key={option.text}
              onClick={(e) => handleMenuItemClick(option, e)}
              className="w-full flex items-center gap-2.5 px-4 py-2 text-xs font-medium text-slate-700 hover:bg-indigo-50 hover:text-indigo-700 transition-colors"
            >
              <span className="text-slate-400">{option.icon}</span>
              {option.text}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
