import axios from "axios";
import React, { useState } from "react";
import { FaUpload, FaCheckCircle, FaFilePdf, FaFileWord, FaSpinner } from "react-icons/fa";
import { MdErrorOutline } from "react-icons/md";
import toast, { Toaster } from 'react-hot-toast';

const UploadSection = () => {
  const [file, setFile] = useState(null);
  const [loading, setLoading] = useState(false);
  const [progress, setProgress] = useState(0);
  const [downloadUrl, setDownloadUrl] = useState(null);

  const API_ENDPOINT =
    import.meta.env.VITE_API_URL ||
    "http://localhost:8080/api/convert/pdf-to-docx";

  const handleFileChange = (e) => {
    // Clear previous states
    setFile(null);
    setDownloadUrl(null);

    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    if (selectedFile.type !== "application/pdf") {
      toast.error("Invalid file type. Please upload a PDF file.");
      return;
    }
    const MAX_SIZE = 10 * 1024 * 1024; // 10MB
    if (selectedFile.size > MAX_SIZE) {
      toast.error("File is too large. Max size is 10MB.");
      return;
    }
    
    setFile(selectedFile);
    toast.success(`PDF selected: ${selectedFile.name}`);
  };

  const handleUpload = async () => {
    if (!file) {
      toast.error("Please select a PDF file first.");
      return;
    }

    setLoading(true);
    setProgress(0);
    setDownloadUrl(null);

    const formData = new FormData();
    formData.append("file", file);
    
    const toastId = toast.loading("Uploading and Converting...");

    try {
      const response = await axios.post(API_ENDPOINT, formData, {
        responseType: "blob",
        onUploadProgress: (e) => {
          const percent = Math.round((e.loaded * 100) / e.total);
          setProgress(percent);
          if (percent < 100) {
            toast.loading(`Conversion in progress... ${percent}%`, { id: toastId });
          }
        },
      });

      const blob = new Blob([response.data], {
        type: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
      });
      const url = URL.createObjectURL(blob);
      setDownloadUrl(url);
      
      toast.success("Conversion complete! Your Word file is ready.", { id: toastId });
    } catch (err) {
      console.error(err);
      toast.error("Conversion failed. Please check the API status. Follow PDF Upload Guidelines", { id: toastId });
    } finally {
      setLoading(false);
    }
  };

  return (
    <div 
        id="convert" 
        className="
            bg-slate-800 shadow-2xl rounded-2xl p-8 md:p-12 w-full max-w-xl 
            text-center border-4 border-slate-700 
            transition-all duration-500 hover:border-red-600
        "
    >
      <Toaster position="top-center" reverseOrder={false} />

      <div className="mb-8">
        <h2 className="text-3xl font-extrabold text-white mb-2">
            PDF <span className="text-red-500">to DOCX</span>
        </h2>
        <p className="text-gray-400">
          The fastest way to convert your document into Word file.
        </p>
      </div>

      <label 
        htmlFor="pdf-upload" 
        className={`
          flex flex-col items-center justify-center p-8 border-4 border-dashed 
          rounded-xl cursor-pointer transition duration-300
          ${file ? 'border-green-500 bg-slate-700/50' : 'border-red-600/50 hover:border-red-500 bg-slate-700'}
        `}
      >
        <input
          id="pdf-upload"
          type="file"
          accept="application/pdf"
          onChange={handleFileChange}
          className="hidden" 
          disabled={loading}
        />
        
        {file ? (
            <div className="text-white">
                <FaFilePdf className="text-5xl text-green-400 mx-auto mb-3" />
                <p className="text-lg font-semibold">{file.name}</p>
                <p className="text-sm text-gray-400 mt-1">Ready to convert.</p>
            </div>
        ) : (
            <div className="text-white">
                <FaUpload className="text-5xl text-red-500 mx-auto mb-3" />
                <p className="text-lg font-semibold">Click to Upload PDF</p>
                <p className="text-sm text-gray-400 mt-1">Maximum 10MB file size.</p>
            </div>
        )}
      </label>


 
      <button
        onClick={handleUpload}
        disabled={!file || loading || downloadUrl} // Disable
        className={`
          w-full mt-6 px-6 py-3 rounded-xl font-bold text-lg text-white shadow-xl
          transition-all duration-300 flex items-center justify-center space-x-2
          transform hover:scale-[1.01]
          ${
            !file || loading || downloadUrl
              ? "bg-gray-600 cursor-not-allowed opacity-75"
              : "bg-gradient-to-r from-red-600 to-red-500 hover:from-red-700 hover:to-red-600"
          }
        `}
      >
        {loading ? (
          <>
            <FaSpinner className="animate-spin" />
            <span>Converting...</span>
          </>
        ) : downloadUrl ? (
            <>
                <FaCheckCircle />
                <span>Conversion Complete</span>
            </>
        ) : (
          <>
            <FaFileWord />
            <span>Convert to Word (.docx)</span>
          </>
        )}
      </button>


      {loading && (
        <div className="w-full bg-gray-700 rounded-full h-2.5 mt-4 overflow-hidden">
          <div
            className="h-full rounded-full transition-all duration-500 ease-out 
                       bg-gradient-to-r from-red-500 to-yellow-400"
            style={{ width: `${progress}%` }}
          ></div>
          <p className="text-xs text-gray-400 mt-1">{progress}%</p>
        </div>
      )}

      {downloadUrl && (
        <div className="mt-6">
          <a
            href={downloadUrl}
            // filename to download
            download={file ? file.name.replace(/\.pdf$/i, '.docx') : "converted.docx"} 
            className="
              inline-flex items-center space-x-2 
              bg-green-600 hover:bg-green-700 text-white font-bold py-3 px-8 
              rounded-xl text-lg shadow-xl transition-all duration-300 
              transform hover:scale-105
            "
            onClick={() => {
                // old file remove after download
                setTimeout(() => setFile(null), 1000); 
            }}
          >
            <FaFileWord />
            <span>Download DOCX</span>
          </a>
        </div>
      )}
    </div>
  );
};

export default UploadSection;