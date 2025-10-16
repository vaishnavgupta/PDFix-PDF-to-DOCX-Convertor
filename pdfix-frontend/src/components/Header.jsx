import React from "react";
import { FiFileText } from "react-icons/fi";
import { IoRefresh } from "react-icons/io5";

const Header = () => {
  return (
    <header className="w-full bg-slate-900 shadow-xl py-4 px-8 flex justify-between items-center border-b-4 border-red-600">
      <div className="flex items-center space-x-2">
        <FiFileText className="text-red-500 text-3xl" />

        <h1 className="text-3xl font-extrabold tracking-tight text-white">
          PDF<span className="text-red-500">ix</span>
        </h1>
      </div>
      <nav>
        <a
          href="#convert"
          className="
                    inline-flex items-center px-4 py-2 
                    text-white font-semibold rounded-lg shadow-md transition duration-300 
                    transform hover:scale-105
                    bg-gradient-to-r from-red-600 to-red-500 
                    hover:from-red-700 hover:to-red-600
                "
        >
          <IoRefresh className="mr-2" />
          <span className="mr-2"></span>
          Convert Your PDF
        </a>
      </nav>
    </header>
  );
};

export default Header;
