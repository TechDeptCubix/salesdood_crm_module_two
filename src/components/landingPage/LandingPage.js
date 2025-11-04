import { useEffect, useState, useRef } from "react";
import {
  Calculator,
  BarChart3,
  TrendingUp,
  PiggyBank,
  Wifi,
  Database,
  Calendar,
  Star,
  Users,
  Shield,
  Zap,
  ArrowRight,
} from "lucide-react";

import SalesdoodLogo from "../../utils/salesDood2.png";
import BrandCarousal from "./BrandCarousal";
import FeatureSection from "./FeatureSection";
import TasksSection from "./TaskSection";
import CallToActionComponent from "./CallToAction";
import Footer from "./Footer";

export default function LandingPage() {
  const [navbarHidden, setNavbarHidden] = useState(false);
  const lastScrollTop = useRef(0);

  // Navbar hide on scroll down, show on scroll up
  useEffect(() => {
    const handleScroll = () => {
      const currentScrollTop =
        window.pageYOffset || document.documentElement.scrollTop;

      if (currentScrollTop > lastScrollTop.current) {
        // Scrolling down - hide navbar
        setNavbarHidden(true);
      } else if (currentScrollTop < lastScrollTop.current) {
        // Scrolling up - show navbar
        setNavbarHidden(false);
      }

      lastScrollTop.current = currentScrollTop <= 0 ? 0 : currentScrollTop;
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Intersection observer for fade-in animations
  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) {
            entry.target.classList.add("opacity-100", "translate-y-0");
            entry.target.classList.remove("opacity-0", "translate-y-8");
          }
        });
      },
      { threshold: 0.1, rootMargin: "0px 0px -50px 0px" }
    );

    const elements = document.querySelectorAll(".fade-in");
    elements.forEach((el) => observer.observe(el));

    return () => observer.disconnect();
  }, []);

  const features = [
    {
      icon: <Database size={28} />,
      text: "Data Consolidation",
      description: "Unify all data sources",
    },
    {
      icon: <BarChart3 size={28} />,
      text: "Financial Reporting",
      description: "Real-time insights",
    },
    {
      icon: <Calculator size={28} />,
      text: "Budgeting & Forecasting",
      description: "Predictive planning",
    },
    {
      icon: <Wifi size={28} />,
      text: "ERP-Excel Connectivity",
      description: "Seamless integration",
    },
    {
      icon: <Calendar size={28} />,
      text: "Year-End Close",
      description: "Streamlined process",
    },
    {
      icon: <PiggyBank size={28} />,
      text: "Cash Management",
      description: "Optimize cash flow",
    },
    {
      icon: <TrendingUp size={28} />,
      text: "Data Analysis",
      description: "Advanced analytics",
    },
  ];

  return (
    <div className=" text-gray-900 overflow-x-hidden bg-white">
      <nav
        className={` fixed top-0 left-0 right-0 z-50 transition-all duration-300 ${
          navbarHidden ? "-translate-y-full" : "translate-y-0"
        } bg-transparent backdrop-blur-sm`}
      >
        <div className="lg:max-w-7xl mx-auto flex items-center justify-between px-6 py-3">
          <div className="flex items-center">
            <img src={SalesdoodLogo} alt="" className="h-12" />{" "}
          </div>

          <ul className="hidden md:flex gap-8 font-medium text-gray-600">
            <li>
              <a
                href="#solutions"
                className="hover:text-blue-600 transition-colors duration-200"
              >
                Solutions
              </a>
            </li>
            <li>
              <a
                href="#product"
                className="hover:text-blue-600 transition-colors duration-200"
              >
                Product
              </a>
            </li>
            <li>
              <a
                href="#pricing"
                className="hover:text-blue-600 transition-colors duration-200"
              >
                Pricing
              </a>
            </li>
            <li>
              <a
                href="#resources"
                className="hover:text-blue-600 transition-colors duration-200"
              >
                Resources
              </a>
            </li>
          </ul>

          <div className="flex items-center gap-3">
            <button className="px-4 py-2 text-gray-600 hover:text-blue-600 transition-colors duration-200">
              Login
            </button>
            <button className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors duration-200 shadow-sm hover:shadow-md">
              Request Demo
            </button>
          </div>
        </div>
      </nav>

      {/* Hero Section with padding to prevent overlap */}
      <section className="min-h-screen flex flex-col justify-center items-center text-center lg:px-6 px-4 relative bg-gradient-to-br from-blue-50 to-indigo-100 pt-20">
        {/* Subtle background pattern */}
        <div
          className="absolute inset-0 opacity-5"
          style={{
            backgroundImage: `radial-gradient(circle, #3b82f6 1px, transparent 1px)`,
            backgroundSize: "30px 30px",
          }}
        />

        <div className="fade-in opacity-0 translate-y-8 transition-all duration-1000 lg:max-w-6xl relative z-10">
          {/* Trust Indicators */}
          <div className="lg:mb-8 mb-5 flex justify-center lg:gap-6 gap-3 flex-wrap">
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-blue-100 shadow-sm">
              <Users size={16} className="text-blue-600" />
              <span className="text-sm text-gray-700">15,000+ Users</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-green-100 shadow-sm">
              <Shield size={16} className="text-green-600" />
              <span className="text-sm text-gray-700">Enterprise Security</span>
            </div>
            <div className="flex items-center gap-2 bg-white/80 backdrop-blur-sm px-4 py-2 rounded-full border border-amber-100 shadow-sm">
              <Zap size={16} className="text-amber-600" />
              <span className="text-sm text-gray-700">AI-Powered</span>
            </div>
          </div>
          <h1 className="text-5xl md:text-7xl font-bold leading-tight mb-6 text-gray-800">
            Drive Efficiency. <br />
            Accelerate{" "}
            <span className="relative inline-block">
              <span className="text-blue-600 font-extrabold z-10 relative">
                Growth
              </span>
              <span className="absolute left-0 bottom-0 w-full h-2 bg-gradient-to-r from-blue-400 via-blue-500 to-blue-600 rounded-full blur-sm opacity-70 z-0"></span>
            </span>
          </h1>
          <p className="mt-6 text-xl md:text-2xl text-gray-700 lg:max-w-4xl mx-auto leading-relaxed">
            The only ERP designed for the auto parts industry - with powerful
            cloud support for inventory, sales, reporting, and more.
          </p>
          <div className="mt-10 text-xl font-medium text-gray-800">
            Discover a smarter way to manage your business.
          </div>

          {/* Feature Grid */}
          <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 lg:gap-6 gap-3 lg:mt-10 mt-5  lg:px-4">
            {features.map((feature, idx) => (
              <div
                key={idx}
                className="fade-in opacity-0 group relative lg:p-6 p-3 bg-white rounded-2xl border border-gray-100 shadow-sm hover:shadow-xl transition-all duration-500 hover:-translate-y-2 bg-gradient-to-br from-white to-blue-50/50"
              >
                <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"></div>
                <div className="relative flex flex-col items-center text-center">
                  <div className="w-16 h-16 flex items-center justify-center rounded-full bg-blue-100 text-blue-600 mb-4 group-hover:bg-blue-600 group-hover:text-white transition-all duration-300">
                    {feature.icon}
                  </div>
                  <h3 className="font-semibold text-lg text-gray-800 mb-2">
                    {feature.text}
                  </h3>
                  <p className="text-sm text-gray-600 leading-relaxed">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div className="flex justify-center mt-14">
            <button className="group bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-3">
              Request a Demo
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform duration-300"
              />
            </button>
          </div>
        </div>

        {/* Wave Separator */}
        <div className="absolute bottom-0 left-0 right-0">
          <svg
            viewBox="0 0 1440 120"
            className="w-full h-auto"
            preserveAspectRatio="none"
          >
            <path
              d="M0,64L48,69.3C96,75,192,85,288,90.7C384,96,480,96,576,85.3C672,75,768,53,864,48C960,43,1056,53,1152,64C1248,75,1344,85,1392,90.7L1440,96L1440,120L1392,120C1344,120,1248,120,1152,120C1056,120,960,120,864,120C768,120,672,120,576,120C480,120,384,120,288,120C192,120,96,120,48,120L0,120Z"
              fill="#f8fafc"
            />
          </svg>
        </div>
      </section>

      {/* Integration Section */}
      <section className="bg-slate-50 lg:py-16 py-8 text-center relative">
        <div className="fade-in opacity-0 translate-y-6 transition-all duration-1000  px-6">
          {/* Rating Cards */}
          <div className="flex justify-center gap-8 flex-wrap lg:mb-12 mb-6">
            <div className="group flex items-center gap-4 bg-white px-8 py-4 rounded-xl shadow-sm hover:shadow-md border border-gray-100 hover:-translate-y-1 transition-all duration-300">
              <div className="bg-blue-600 text-white w-12 h-12 flex items-center justify-center rounded-lg font-bold text-lg">
                C
              </div>
              <div className="text-left">
                <p className="font-bold text-gray-800 text-lg">Capterra: 4.8</p>
                <div className="flex text-amber-400 text-lg">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>
              </div>
            </div>

            <div className="group flex items-center gap-4 bg-white px-8 py-4 rounded-xl shadow-sm hover:shadow-md border border-gray-100 hover:-translate-y-1 transition-all duration-300">
              <div className="bg-blue-600 text-white w-12 h-12 flex items-center justify-center rounded-lg font-bold text-lg">
                G
              </div>
              <div className="text-left">
                <p className="font-bold text-gray-800 text-lg">G2: 4.9</p>
                <div className="flex text-amber-400 text-lg">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} size={16} fill="currentColor" />
                  ))}
                </div>
              </div>
            </div>
          </div>
          {/* Content */}
          <div className="space-y-6 mb-12">
            <h2 className="text-5xl md:text-6xl font-bold text-gray-900">
              Perfectly <span className="text-blue-600">Custom</span>
            </h2>
            <h3 className="text-3xl font-semibold text-gray-700">
              Your one source of truth.
            </h3>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto leading-relaxed">
              With a single, unified suite,{" "}
              <span className="font-bold text-blue-600">Cubix ERP</span>{" "}
              provides a unique combination of solutions that are both{" "}
              <span className="font-semibold text-gray-800">
                robust and scalable,{" "}
              </span>
              helping you minimize risk and{" "}
              <span className="font-semibold text-blue-600">
                maximize your ROI{" "}
              </span>
              .
            </p>
          </div>
          {/* CTA Button */}
          <div className="flex justify-center">
            <button className="group bg-gradient-to-r from-blue-600 to-blue-700 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-lg hover:shadow-xl transform hover:-translate-y-1 transition-all duration-300 flex items-center gap-3">
              Request a Demo
              <ArrowRight
                size={20}
                className="group-hover:translate-x-1 transition-transform duration-300"
              />
            </button>
          </div>
          {/* <div className=" max-w-7xl mx-auto">
            <BrandCarousal />
          </div> */}
        </div>
      </section>
      <section className=" lg:p-10 p-5 bg-blue-600 lg:rounded-t-[100px] rounded-t-[50px]">
        <FeatureSection />
      </section>
      <section className=" bg-white lg:p-10 p-2">
        <TasksSection salesdoodLogo={SalesdoodLogo} />
      </section>
      <section className=" lg:px-24 px-5 lg:py-10 py-5 ">
        <CallToActionComponent />
      </section>
      <Footer salesdoodLogo={SalesdoodLogo} />
    </div>
  );
}
