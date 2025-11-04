import React from "react";
import {
  MapPin,
  Mail,
  Twitter,
  Instagram,
  Linkedin,
} from "lucide-react";
import { TbBrandFacebook } from "react-icons/tb";
import dayjs from "dayjs";

const Footer = ({ salesdoodLogo }) => {
  const currentYear = dayjs().year();
  return (
    <footer className="bg-blue-50 text-gray-800 lg:p-10 p-5">
      <div className="lg:px-6 px-2">
        <div className="grid lg:grid-cols-3 lg:gap-12 gap-6 lg:mb-12 mb-5">
          <div className="lg:col-span-1">
            <h2 className="text-3xl font-semibold mb-4 leading-tight">
              Please feel free to get in
              <br />
              touch with us
            </h2>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 p-3 rounded-full">
              <MapPin className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-3 text-blue-600">
                Our Location
              </h3>
              <p className="text-gray-600 leading-relaxed">
                Al Nazriya Buildings - Suit No 129
                <br />
                Damascus Street - Al Qusais - Dubai
              </p>
            </div>
          </div>
          <div className="flex items-start gap-4">
            <div className="bg-blue-600 p-3 rounded-full">
              <Mail className="w-6 h-6 text-white" />
            </div>
            <div>
              <h3 className="text-xl font-semibold mb-3 text-blue-600">
                How Can We Help?
              </h3>
              <div className="space-y-2 text-gray-600">
                <p>info@cubixitsolutions.com</p>
                <p>+971 504335711 </p>
              </div>
            </div>
          </div>
        </div>
        <div className="border-t border-blue-200 pt-8">
          <div className="flex flex-col md:flex-row justify-between items-center gap-6">
            <div className="flex lg:flex-row flex-col items-center gap-4">
              <div className=" ">
                <img src={salesdoodLogo} alt="" className=" h-10" />{" "}
              </div>
              <div className="hidden md:block w-px h-6 bg-gray-300"></div>
              <p className="text-gray-500 text-sm">
                © {currentYear} Salesdood | All Rights Reserved
              </p>
            </div>
            <div className="flex gap-4">
              <a
                href=""
                className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:opacity-80 transition-opacity duration-300"
              >
                <TbBrandFacebook className="w-5 h-5 text-white" />
              </a>
              <a
                href="#"
                className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:opacity-80 transition-opacity duration-300"
              >
                <Twitter className="w-5 h-5 text-white" />
              </a>
              <button className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:opacity-80 transition-opacity duration-300">
                <Instagram className="w-5 h-5 text-white" />
              </button>
              <a
                href="#"
                className="w-10 h-10 bg-blue-600 rounded-full flex items-center justify-center hover:opacity-80 transition-opacity duration-300"
              >
                <Linkedin className="w-5 h-5 text-white" />
              </a>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
