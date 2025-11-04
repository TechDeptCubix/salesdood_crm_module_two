import { ArrowRight } from "lucide-react";
import React from "react";
import Gemini5 from "../../utils/Gemini-5.png";
import Gemini2 from "../../utils/Gemini-2.png";
import Gemini6 from "../../utils/Gemini-6.png";
import Gemini7 from "../../utils/Gemini-7.png";

const FeatureSection = () => {
  return (
    <div>
      <section className="text-white lg:py-14 lg:px-16 flex flex-col lg:gap-10 gap-5">
        <div className="container mx-auto flex lg:flex-row flex-col lg:gap-20 items-center mb-12 fade-in opacity-0 translate-y-6 transition-all duration-1000">
          <div className="lg:max-w-xl lg:w-full md:w-1/2 w-5/6   ">
            <img
              className=" object-cover object-center rounded-3xl h-full"
              alt="hero"
              src={Gemini2}
            />
          </div>
          <div className="lg:flex-grow md:w-1/2 flex flex-col md:items-start md:text-left items-center text-center ">
            <h1 className=" leading-relaxed sm:text-4xl text-3xl mb-4 font-medium text-white">
              Tailored for Success: <br className="hidden lg:inline-block" />
              Your ERP, Your Way
            </h1>
            <p className="mb-8 leading-relaxed">
              A generic ERP can't capture what makes your business unique. Your
              custom workflows are your competitive edge, not a hurdle to
              overcome. We believe your ERP should adapt to you, not the other
              way around. Our cloud-based solution is designed to perfectly
              align with your operations, ensuring smooth adoption and
              guaranteed success.
            </p>
            <div className="flex justify-center">
              <button className="group bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:bg-gray-50 transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-3">
                Request Demo
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </button>
            </div>
          </div>
        </div>
        <div className="container mx-auto flex lg:flex-row flex-col-reverse lg:gap-20 items-center mb-12 fade-in opacity-0 translate-y-6 transition-all duration-1000 ">
          <div className="lg:flex-grow md:w-1/2 flex flex-col md:items-start md:text-left items-center text-center ">
            <h1 className=" leading-relaxed sm:text-4xl text-3xl mb-4 font-medium text-white">
              Personalize Your Workspace
            </h1>
            <p className="mb-8 leading-relaxed">
              At CUBIX, we believe your software should adapt to you, not the
              other way around. We offer a solution that encompasses
              industry-specific solutions and provides the ability to tailor
              your system to suit your unique business requirements. This allows
              users to personalize their individual workstations to meet their
              specific roles and needs, rather than the system dictating how a
              business should be run.
            </p>
            <div className="flex justify-center">
              <button className="group bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:bg-gray-50 transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-3">
                Request Demo
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </button>
            </div>
          </div>
          <div className="lg:max-w-xl lg:w-full md:w-1/2 w-5/6   ">
            <img
              className=" object-cover object-center rounded-3xl h-full"
              alt="hero"
              src={Gemini5}
            />
          </div>
        </div>
        <div className="container mx-auto flex lg:flex-row flex-col lg:gap-20 items-center lg:mb-0 mb-10 fade-in opacity-0 translate-y-6 transition-all duration-1000  ">
          <div className="lg:max-w-xl lg:w-full md:w-1/2 w-5/6  ">
            <img
              className=" object-cover object-center  rounded-3xl h-full"
              alt="hero"
              src={Gemini7}
            />
          </div>
          <div className="lg:flex-grow md:w-1/2 flex flex-col md:items-start md:text-left items-center text-center ">
            <h1 className=" leading-relaxed sm:text-4xl text-3xl mb-4 font-medium text-white">
              Scalability to Manage Growth
            </h1>
            <p className="mb-8 leading-relaxed">
              CUBIX's ERP system grows with you. Built on robust technology, it
              provides the agility and scalability to adapt to your changing
              needs cost-effectively. With Cubix, you can quickly expand your
              system to include new departments or processes, and even link with
              trusted customers and suppliers. This allows you to process more
              transactions faster, boosting productivity and performance across
              your entire organization.{" "}
            </p>
            <div className="flex justify-center">
              <button className="group bg-white text-blue-600 px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:shadow-xl hover:bg-gray-50 transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-3">
                Request Demo
                <ArrowRight
                  size={20}
                  className="group-hover:translate-x-1 transition-transform duration-300"
                />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
};

export default FeatureSection;
