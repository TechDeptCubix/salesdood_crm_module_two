import React from 'react';
import Accordion from '@mui/material/Accordion';
import AccordionActions from '@mui/material/AccordionActions';
import AccordionSummary from '@mui/material/AccordionSummary';
import AccordionDetails from '@mui/material/AccordionDetails';
import Typography from '@mui/material/Typography';
import ExpandMoreIcon from '@mui/icons-material/ExpandMore';
import {
  AiOutlineFileText,
  AiOutlineForm,
} from "react-icons/ai";

const JobsBackup = () => {
  return (
    <div className="p-6 bg-white h-full w-full">
      <div className="text-3xl font-bold text-gray-800 mb-4 border-b pb-2 flex justif-left items-center gap-2">
        <AiOutlineForm className="w-7 h-7" />
        Jobs Dashboard
      </div>



      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <div className='flex flex-col justify-center items-start'>

        <h3 className="text-lg font-semibold text-blue-800">Pending Jobs</h3>
        <p className="text-sm text-blue-700 mt-1">5 jobs pending review</p>
          </div>
      </AccordionSummary>
        <AccordionDetails>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
          malesuada lacus ex, sit amet blandit leo lobortis eget.
        </AccordionDetails>
      </Accordion>        
      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <div className='flex flex-col justify-center items-start'>
        <h3 className="text-lg font-semibold text-blue-800">Pending Jobs</h3>
        <p className="text-sm text-blue-700 mt-1">5 jobs pending review</p>
      </div>
      </AccordionSummary>
        <AccordionDetails>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
          malesuada lacus ex, sit amet blandit leo lobortis eget.
        </AccordionDetails>
      </Accordion>        
      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <div className='flex flex-col justify-center items-start'>
        <h3 className="text-lg font-semibold text-blue-800">Pending Jobs</h3>
        <p className="text-sm text-blue-700 mt-1">5 jobs pending review</p>
      </div>
      </AccordionSummary>
        <AccordionDetails>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
          malesuada lacus ex, sit amet blandit leo lobortis eget.
        </AccordionDetails>
      </Accordion>        
      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <div className='flex flex-col justify-center items-start'>
        <h3 className="text-lg font-semibold text-blue-800">Pending Jobs</h3>
        <p className="text-sm text-blue-700 mt-1">5 jobs pending review</p>
      </div>
      </AccordionSummary>
        <AccordionDetails>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
          malesuada lacus ex, sit amet blandit leo lobortis eget.
        </AccordionDetails>
      </Accordion>        
      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <div className='flex flex-col justify-center items-start'>
        <h3 className="text-lg font-semibold text-blue-800">Pending Jobs</h3>
        <p className="text-sm text-blue-700 mt-1">5 jobs pending review</p>
      </div>
      </AccordionSummary>
        <AccordionDetails>
          <div className='bg-gray-500'>

          <p>
            
            Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
          malesuada lacus ex, sit amet blandit leo lobortis eget.
            </p>
          </div>
        </AccordionDetails>
      </Accordion>        
      <Accordion>
        <AccordionSummary
          expandIcon={<ExpandMoreIcon />}
          aria-controls="panel1-content"
          id="panel1-header"
        >
          <div className='flex flex-col justify-center items-start'>
        <h3 className="text-lg font-semibold text-blue-800">Pending Jobs</h3>
        <p className="text-sm text-blue-700 mt-1">5 jobs pending review</p>
      </div>
      </AccordionSummary>
        <AccordionDetails>
          Lorem ipsum dolor sit amet, consectetur adipiscing elit. Suspendisse
          malesuada lacus ex, sit amet blandit leo lobortis eget.
        </AccordionDetails>
      </Accordion>        
         


      {/* <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        
        <div className="bg-blue-100 rounded-lg p-4 shadow-md">
          <h3 className="text-lg font-semibold text-blue-800">Pending Jobs</h3>
          <p className="text-sm text-blue-700 mt-1">5 jobs pending review</p>
        </div>
        <div className="bg-green-100 rounded-lg p-4 shadow-md">
          <h3 className="text-lg font-semibold text-green-800">In Progress</h3>
          <p className="text-sm text-green-700 mt-1">3 active job cards</p>
        </div>
        <div className="bg-yellow-100 rounded-lg p-4 shadow-md">
          <h3 className="text-lg font-semibold text-yellow-800">Completed</h3>
          <p className="text-sm text-yellow-700 mt-1">12 jobs completed</p>
        </div>
      </div> */}
    </div>
  );
};

export default JobsBackup;
