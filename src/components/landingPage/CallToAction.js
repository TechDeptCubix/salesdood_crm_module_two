import React from "react";

const CallToActionComponent = () => {
  return (
    <section className="relative bg-blue-600 lg:py-14 py-7 overflow-hidden rounded-3xl lg:max-w-7xl mx-auto">
      <div className="absolute inset-0">
        {/* Floating circles */}
        <div className="absolute top-10 left-10 w-32 h-32 bg-blue-500 rounded-full opacity-20 animate-pulse"></div>
        <div className="absolute top-20 right-20 w-24 h-24 bg-blue-700 rounded-full opacity-30 animate-pulse delay-1000"></div>
        <div className="absolute bottom-20 left-20 w-40 h-40 bg-blue-500 rounded-full opacity-15 animate-pulse delay-2000"></div>
        <div className="absolute bottom-10 right-10 w-20 h-20 bg-blue-700 rounded-full opacity-25 animate-pulse delay-500"></div>

        {/* Grid pattern */}
        <div className="absolute inset-0 opacity-5">
          <svg width="60" height="60" className="w-full h-full">
            <defs>
              <pattern
                id="grid"
                width="60"
                height="60"
                patternUnits="userSpaceOnUse"
              >
                <path
                  d="M 60 0 L 0 0 0 60"
                  fill="none"
                  stroke="#ffffff"
                  strokeWidth="1"
                />
              </pattern>
            </defs>
            <rect width="100%" height="100%" fill="url(#grid)" />
          </svg>
        </div>
      </div>

      <div className="relative z-10 lg:max-w-6xl mx-auto px-6">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Left side - Content */}
          <div>
            {/* Badge */}
            <div className="inline-block bg-blue-500 text-white px-4 py-2 rounded-full text-sm font-medium mb-6">
              Transform Your Finance Operations
            </div>

            {/* Main Heading */}
            <h2 className="text-5xl md:text-6xl font-bold text-white lg:mb-8 mb-2 leading-tight">
              Get started with
              <br />
              {/* <span className=" text-blue-600 bg-white"> */}
              our free trial
              {/* </span>    */}
            </h2>
          </div>

          {/* Right side - CTA Buttons */}
          <div className="flex lg:flex-row flex-col gap-4">
            <button className="bg-white text-blue-600 px-10 py-4 rounded-xl font-semibold text-lg hover:bg-gray-50 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              Request a Demo
            </button>

            <button className="bg-green-500 text-white px-10 py-4 rounded-xl font-semibold text-lg hover:bg-green-600 transition-all duration-300 shadow-lg hover:shadow-xl transform hover:-translate-y-1">
              Start Free Trial
            </button>
          </div>
        </div>
      </div>
    </section>
  );
};

export default CallToActionComponent;
