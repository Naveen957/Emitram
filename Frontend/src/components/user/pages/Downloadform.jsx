import { useEffect, useState } from "react";
import axios from "axios";
import { Download, Search } from "lucide-react";
import api from "../api/axios"
import { toast } from "react-toastify";

const Downloadform = () => {
  const [pdfs, setPdfs] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");

  useEffect(() => {
    const fetchPdfs = async () => {
      try {
        const response = await api.get("/upload");
        if (response.data.success) {
          setPdfs(response.data.pdfs);
        } else {
          setError("Failed to fetch PDFs");
        }
      } catch (err) {
        setError(err.message || "Error fetching PDFs");
      } finally {
        setLoading(false);
      }
    };

    fetchPdfs();
  }, []);

  // filter by search text
  const filteredPdfs = pdfs.filter((pdf) =>
    (pdf.name || "").toLowerCase().includes(search.toLowerCase())
  );

  const handleDownload = async (id, name) => {
    try {
      const res = await api.get(
        `/upload/${id}/download`,
        { responseType: "blob" }
      );

      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement("a");
      link.href = url;
      link.setAttribute("download", `${name || "file"}.pdf`);
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.URL.revokeObjectURL(url);
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    }
  };
  return (
    <div className="flex justify-center  min-h-screen ">
      <div className="bg-white rounded-lg  w-[800px] p-6 ">
        {/* Title */}
        <h1 className="text-3xl font-bold text-center text-[#31C4A8]">
          Download Forms
        </h1>
        <div className="w-32 h-0.5 bg-[#31C4A8] mx-auto my-2"></div>

        {/* Search */}
        <div className="flex items-center gap-3 mt-6 ml-10">
          <div className="flex items-center bg-[#F6FAFD] border border-gray-300 rounded-md">
            <Search size={16} color="#bdbdbd" className="ml-5" />
            <input
              type="text"
              placeholder="Search by name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              className="w-[450px] px-2 py-2 outline-none text-sm "
            />
          </div>
        </div>

        {/* Divider */}
        <hr className="my-5 border-gray-200" />

        {/* Forms List */}
        <div className="flex flex-col gap-3 ml-10 max-h-[600px] overflow-y-auto pr-1 hide-scrollbar">
          {loading && <p className="text-gray-500">Loading...</p>}
          {error && <p className="text-red-500">{error}</p>}

          {!loading &&
            !error &&
            filteredPdfs.map((pdf, idx) => (
              <div key={idx} className="flex gap-3">
                {/* Text Box */}
                <div className="w-[600px] bg-[#EEF8F7] border border-[#31C4A8] rounded-lg px-4 py-2 shadow-sm hover:shadow-md transition">
                  <span className="text-sm font-medium text-[#31C4A8]">
                    {pdf.name || "Untitled PDF"}
                  </span>
                </div>

                {/* Download Icon Box */}
                <button
                  onClick={() => handleDownload(pdf._id, pdf.name)}
                  className="flex items-center justify-center w-10 h-10 rounded-md bg-[#EEF8F7] border border-[#31C4A8] text-[#31C4A8] hover:bg-[#E6F7F4] transition shadow-sm hover:shadow-md"
                >
                  <Download size={20} />
                </button>
              </div>
            ))}

          {!loading && !error && filteredPdfs.length === 0 && (
            <p className="text-gray-500">No forms found</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Downloadform;
