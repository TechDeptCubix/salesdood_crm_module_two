import React from 'react';
import { Link } from 'react-router-dom'; // Optional if using react-router

const BreadcrumbNav = ({ pathArray , currentPathName}) => {

  // console.log("pathArray ", pathArray)

  return (
    <div className="relative  text-white py-2 px-4">
      {/* SVG Background */}
     

      {/* pathArray */}
      <nav className="relative z-10" aria-label="Breadcrumb">
        <ol className="flex flex-wrap items-center space-x-2 text-sm md:text-base">
          <li>
            <Link
              to="/"
              className="flex items-center space-x-1 text-indigo-500 hover:text-indigo-700 transition"
            >
              <svg
                className="w-5 h-5 mr-1"
                fill="currentColor"
                viewBox="0 0 20 20"
              >
                <path d="M10 2L2 9h2v7h5v-4h2v4h5V9h2L10 2z" />
              </svg>
              <span>Home</span>
            </Link>
          </li>

          { currentPathName != "/home"  && pathArray?.slice(1).map((crumb, index) => (
            <li key={index} className="flex items-center space-x-2">
              <span className="text-gray-500">/</span>
              {index === pathArray.length - 1 ? (
                <span className="text-black">{crumb}</span>
              ) : (
                <Link
                  to={"/"+crumb}
                  className="text-indigo-500 hover:text-indigo-700 transition"
                >
                  {crumb}
                </Link>
              )}
            </li>
          ))}
        </ol>
      </nav>
    </div>
  );
};

export default BreadcrumbNav;
