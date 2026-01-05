import React, { useState, useEffect } from "react";
import { Worker, Viewer } from "@react-pdf-viewer/core";
import "@react-pdf-viewer/core/lib/styles/index.css";
import { useNavigate } from "react-router-dom";
import instance from "../api/axios";
import { SlArrowRight } from "react-icons/sl";
import { LuUpload } from "react-icons/lu";
import { IoMdCheckmarkCircleOutline } from "react-icons/io";
import { ToastContainer, toast } from "react-toastify";


export default function AgreementPage() {
  const[trainingScheduled,setTrainingScheduled]=useState(false)
  const [step, setStep] = useState(1);
  const [progress, setProgress] = useState(25);

  const [pdfUrl, setPdfUrl] = useState("");
  const [signature, setSignature] = useState(null);

  const [fathersName, setFathersName] = useState("");
  const [dob, setDob] = useState("");
  const [permanentAddress, setPermanentAddress] = useState("");

  const [otp, setOtp] = useState("");
  const [otpSent, setOtpSent] = useState(false);
  const [otpVerified, setOtpVerified] = useState(false);

  const navigate = useNavigate();
  const userId = localStorage.getItem("userId");

  const [agreed, setAgreed] = useState(false);
  const [timer, setTimer] = useState(0);

  useEffect(() => {
    let interval;
    if (timer > 0) {
      interval = setInterval(() => setTimer((prev) => prev - 1), 1000);
    }
    return () => clearInterval(interval);
  }, [timer]);



  // Step 1 → Submit details & load preview
  const handleDetailsSubmit = async () => {
    if (!fathersName || !dob || !permanentAddress) {
      return toast.warn("Please fill in all fields");
    }
    const formattedAddress = permanentAddress
      .split("\n")
      .map((line) => line.trim())
      .filter((line) => line.length > 0)
      .join(", ");

    try {
      const { data } = await instance.post("/agreement/save-details", {
        userId,
        fathersName,
        dob,
        permanentAddress: formattedAddress,
      });
      setPdfUrl(data.preview);
      setStep(2);
      setProgress(50);
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };

  const handleSignatureUpload = async () => {
    if (!signature) {
      toast.warn("Please upload your signature.");
      return;
    }
    if (!agreed) {
      toast.warn("Please confirm the agreement first.");
      return;
    }

    const allowedTypes = ["image/png", "image/jpeg", "image/jpg"];
    if (!allowedTypes.includes(signature.type)) {
      return toast.info("Unsupported file type. Only PNG or JPEG allowed.");
    }

    const maxSize = 1 * 1024 * 1024; // 1MB
    if (signature.size > maxSize) {
      return toast.info("File too large. Maximum allowed size is 1MB.");
    }

    // const checkDimensions = (file) =>
    //   new Promise((resolve, reject) => {
    //     const img = new Image();
    //     img.src = URL.createObjectURL(file);
    //     img.onload = () => {
    //       if (img.width !== 250 || img.height !== 250) {
    //         reject("Preferred dimensions are 250×250 px.");
    //       } else {
    //         resolve();
    //       }
    //     };
    //     img.onerror = () => reject("Failed to read image.");
    //   });

    // try {
    //   await checkDimensions(signature);
    // } catch (err) {
    //   return toast.error(err);
    // }

    // ✅ Upload signature directly (PNG/JPEG)
    const formData = new FormData();
    formData.append("signature", signature);

    try {
      const { data } = await instance.post(
        `/agreement/finalize/${userId}`,
        formData,
        { headers: { "Content-Type": "multipart/form-data" } }
      );

      setPdfUrl(data.pdf);
      setStep(3);
      setProgress(75);

      // Send OTP
      const otpResponse = await instance.post("/agreement/send-otp", { userId });
      if (otpResponse.data.success) {
        setOtpSent(true);
        setTimer(120); // 2 min countdown
        toast.success("OTP has been sent to your registered email!");
      } else {
        toast.error("Failed to send OTP. Try again.");
      }
    } catch (err) {
      toast.error(err.response?.data?.message || err.message);
    }
  };


  // Step 3 → Verify OTP
  const handleVerifyOtp = async () => {
    if (!otp) return toast.warn("Enter OTP");

    try {

      const { data } = await instance.post("/agreement/verify-otp", {
        userId: String(userId).trim(),
        otp: String(otp).trim(),
      });


      if (data.success) {
        setTrainingScheduled(data.trainingScheduled ?? false)
        setOtpVerified(true);
        setStep(4);
        setProgress(100);
        if (data.pdf) {
          const link = document.createElement("a");
          link.href = data.pdf;
          link.download = "emithram-franchise-Agreement.pdf";
          document.body.appendChild(link);
          link.click();
          document.body.removeChild(link);
        }
      } else {
        toast.error(data.message || "Invalid OTP");
      }
    } catch (err) {
      toast.error("OTP verification failed");
    }
  };



const handleDownload = async (userId) => {
  try {
    const { data } = await instance.get(`/agreement/download-agreement/${userId}`);
    if (!data.pdf) return toast.error("PDF not found");

    const byteCharacters = atob(data.pdf.split(",")[1]);
    const byteNumbers = new Array(byteCharacters.length).fill(0).map((_, i) => byteCharacters.charCodeAt(i));
    const byteArray = new Uint8Array(byteNumbers);
    const blob = new Blob([byteArray], { type: "application/pdf" });

    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `emithram-franchise-Agreement.pdf`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);
  } catch (err) {
    toast.error("Error downloading agreement");
  }
};


  const handleResendOtp = async () => {
    try {
      const otpResponse = await instance.post("/agreement/send-otp", { userId });
      if (otpResponse.data.success) {
        setOtpSent(true);
        setTimer(120); // restart countdown
        toast.success("OTP resent to your registered email!");
      } else {
        toast.error("Failed to resend OTP. Try again.");
      }
    } catch (err) {
      toast.error("Error resending OTP");
    }
  };

  const handleBack = () => {
  if (step > 1) {
    setStep(step - 1);

    if (step === 2) setProgress(25);   // back to step 1
    if (step === 3) setProgress(50);   // back to step 2
    if (step === 4) setProgress(100);  // back to step 3
  }
};


  return (
    <div className="p-6 flex flex-col items-center justify-center min-h-screen bg-[#F3FFFF]">
       <ToastContainer position="top-right" autoClose={3000} />
      {/* Progress Bar */}
      <div className="w-full max-w-5xl">
        <div className="w-full bg-white  h-2 border-1 border-gray-300  overflow-hidden">
          <div
            className="bg-[#25C1A3] h-2  transition-all"
            style={{ width: `${progress}%` }}
          ></div>
        </div>
      </div>

      {/* Step 1 – User Details */}
      {step === 1 && (
        <div className="w-full max-w-5xl flex flex-col gap-4 bg-white justify-center items-center border-1 border-gray-300 shadow-lg rounded-b-lg  ">
          <div className="w-full max-w-2xl flex flex-col gap-4 p-4">
            <h2 className="text-2xl font-semibold flex justify-center text-[#25C1A3] pb-4">Franchise Agreement</h2>
            <span className="w-full flex  gap-4">
              <input
                type="text"
                placeholder="Father's Name"
                value={fathersName}
                onChange={(e) => setFathersName(e.target.value)}
                className="flex-1 border p-2 rounded-sm border-[#25C1A3] bg-gray-100 focus:outline-none focus:ring-1 focus:ring-[#25C1A3]"
              />
              <input
                type={dob ? "date" : "text"}
                placeholder="Date of Birth"
                value={dob}
                onFocus={(e) => (e.target.type = "date")}
                onBlur={(e) => !dob && (e.target.type = "text")} // switch back if empty
                onChange={(e) => setDob(e.target.value)}
                className="flex-1 border p-2 rounded-sm border-[#25C1A3] bg-gray-100 focus:outline-none focus:ring-1 focus:ring-[#25C1A3]"
              />
            </span>
            <textarea
              placeholder="Permanent Address"
              value={permanentAddress}
              onChange={(e) => setPermanentAddress(e.target.value)}
              className="border p-2  border-[#25C1A3] rounded-sm bg-gray-100 focus:outline-none focus:ring-1 focus:ring-[#25C1A3]"
              rows={3}
            />
            <button
              onClick={handleDetailsSubmit}
              className="w-1/4 mx-auto bg-[#25C1A3] text-white px-4 py-1 rounded-full hover:bg-[#19a287] text-lg flex items-center justify-center gap-2 group m-6"
            >
              Next
              <SlArrowRight className=" text-sm " />
            </button>

          </div>
        </div>
      )}

      {/* Step 2 – Agreement Preview + Signature */}
      {step === 2 && (
        <>
          <div className="w-full max-w-5xl flex flex-col gap-4 bg-white mb-4 rounded-b-xl">
            {pdfUrl && (
              <div className="w-full border border-gray-300 h-[500px] overflow-y-auto rounded-b-xl">
                <Worker workerUrl="https://unpkg.com/pdfjs-dist@3.11.174/build/pdf.worker.min.js">
                  <Viewer fileUrl={pdfUrl} />
                </Worker>
              </div>
            )}
          </div>

          <div className="w-full max-w-5xl mx-auto p-4 border border-gray-300 rounded-lg bg-white">
            {/* Checkbox */}
            <label className="flex items-center gap-2 text-sm mb-4 px-6">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(e) => setAgreed(e.target.checked)}
                className="w-4 h-4"
              />
              I confirm that I have read the agreement and accept its terms.
            </label>

            <div className="w-1/2 flex items-center border rounded-lg overflow-hidden mx-auto">
              <input
                type="file"
                accept="image/*"
                onChange={(e) => setSignature(e.target.files[0])}
                className="hidden"
                id="signatureUpload"
              />

              {/* Show file name if uploaded, otherwise placeholder text */}
              <label
                htmlFor="signatureUpload"
                className={`flex-1 text-center py-3 cursor-pointer ${signature ? "text-gray-700" : "text-gray-400"
                  }`}
              >
                {signature ? signature.name : "Upload Your Signature Here"}
              </label>

              <label
                htmlFor="signatureUpload"
                className="bg-[#51d8bd] text-white px-4 py-3 cursor-pointer text-2xl"
              >
                <LuUpload />
              </label>
            </div>

            {/* File format note */}
            <p className="text-xs text-gray-400 text-center mt-1 font-semibold">
              JPG, JPEG, PNG max 1MB, 250 × 250px Preferred
            </p>

            {/* Buttons */}
            <div className="flex justify-center gap-4 mt-6">
              <button
                onClick={handleBack}
                className="px-6 py-2 rounded-full bg-gray-300 text-white cursor-pointer font-semibold"
              >
                Back
              </button>
              <button
                onClick={handleSignatureUpload}
                disabled={!agreed || !signature}
                className={`px-6 py-2 rounded-full font-semibold text-white ${agreed && signature
                  ? "bg-[#25C1A3] hover:bg-[#1aa58a]"
                  : "bg-gray-300 cursor-not-allowed"
                  }`}
              >
                Submit
              </button>
            </div>
          </div>

        </>
      )}


      {/* Step 3 – OTP Verification */}
      {step === 3 && (
        <div className="w-full max-w-5xl flex flex-col gap-3 items-center bg-white py-20">
          <h2 className="text-2xl font-semibold text-[#25C1A3]">OTP Verification</h2>
          <p className="font-semibold text-gray-500 mb-2">
            Enter the Code Sent To Your Registered Email Address
          </p>

          {otpSent && !otpVerified && (
            <>
              <input
                type="text"
                placeholder="Enter OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
                className="w-2/6 border border-[#25C1A3] p-2 rounded-lg mb-6 focus:outline-none focus:ring-1 focus:ring-[#25C1A3]"
              />
              <button
                onClick={handleVerifyOtp}
                className="bg-[#25C1A3] text-white px-2 py-2 rounded-full hover:bg-[#0e846d] w-1/4"
              >
                Continue
              </button>

              {timer > 0 ? (
                <p className="text-gray-600">
                  Resend available in{" "}
                  <span className="font-semibold">
                    {Math.floor(timer / 60)}:{String(timer % 60).padStart(2, "0")}
                  </span>
                </p>
              ) : (
                <button
                  onClick={handleResendOtp}
                  className="bg-gray-300 text-white px-4 py-2 rounded-full hover:bg-gray-400 w-1/4"
                >
                  Resend OTP
                </button>
              )}
            </>
          )}
        </div>
      )}

      {/* Step 4 – Success + Download */}
      {step === 4 && (
        <div className="w-full max-w-5xl flex flex-col  items-center">
        <div className="w-full max-w-5xl flex flex-col  items-center bg-white py-15 mb-10">
          <div className="text-[#25C1A3] text-9xl"><IoMdCheckmarkCircleOutline /></div>
          <label className="text-2xl text-gray-500 font-bold">Thank You!</label>
          <div className=" text-gray-500 text-lg font-semibold ">
             The Agreement has been successfully signed.
          </div>
          <span>
            <p className="text-sm font-semibold text-gray-500">if the Download didn't start Automatically,
          <button
            onClick={() => handleDownload(userId)}
            className="text-[#25C1A3] text-base font-bold transition-transform duration-200 hover:scale-102"
          >
            click here
          </button> </p>
          </span>
          
          
          
        </div>
        {trainingScheduled?<button
            onClick={() => navigate("/user")}
            className="bg-[#25C1A3] text-white px-8 py-2 rounded-full hover:bg-[#18a98c] font-semibold"
          >
           Go to User Dashboard
          </button>:
          <button
            onClick={() => navigate("/schedule-training")}
            className="bg-[#25C1A3] text-white px-8 py-2 rounded-full hover:bg-[#18a98c] font-semibold"
          >
           Schedule your training now
          </button>}
        </div>
      )}
    </div>
  );
}
