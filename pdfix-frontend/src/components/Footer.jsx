import React from "react";

const Footer = () => {
  return (
    <footer className="bg-slate-900 text-center py-4 border-t-2 border-red-600">
      <div className="flex flex-col md:flex-row justify-center items-center space-y-2 md:space-y-0 md:space-x-8 text-sm text-gray-400">
        <p className="hover:text-red-400 transition duration-300 cursor-pointer">
          Privacy Policy
        </p>
        <p className="text-gray-500">|</p>
        <p className="hover:text-red-400 transition duration-300 cursor-pointer">
          Terms of Service
        </p>
        <p className="text-gray-500">|</p>
        <p>
          © {new Date().getFullYear()}{" "}
          <span className="text-red-500 font-bold">PDFix</span> — Fast &
          Reliable Pdf to Docx Conversion
        </p>
      </div>
    </footer>
  );
};

export default Footer;
