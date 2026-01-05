import React, { useEffect, useState, Fragment } from "react";
import { Search, Trash2, Pencil, ArrowUpDown, RotateCw, Check, ChevronsUpDown } from "lucide-react";
import instance from "../api/axios";
import { toast } from 'react-toastify';
import { Listbox, Transition } from "@headlessui/react";


function Uploads() {
  const [documents, setDocuments] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [isEditing, setIsEditing] = useState(false);
  const [selectedDoc, setSelectedDoc] = useState(null);
  const [newFile, setNewFile] = useState(null);
  const [newName, setNewName] = useState("");
  const [newPriority, setNewPriority] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOrder, setSortOrder] = useState("asc");
  const [spin, setSpin] = useState(false);

  // Fetch all PDFs
  const fetchDocuments = async () => {
    try {
      const res = await instance.get("/upload");
      if (res.data.success) {
        const sorted = res.data.pdfs.sort((a, b) => (a.priority || 1) - (b.priority || 1));
        setDocuments(sorted);
      }
    } catch (error) {
      toast.error(error.response?.data?.message || error.message);
    } finally {
      setLoading(false);
    }
  };


  const handleUploadOrUpdate = async (e) => {
    e.preventDefault();
    if (!newName) {
      toast.error("Please provide a document name");
      return;
    }

    try {
      const formData = new FormData();
      formData.append("name", newName);
      formData.append("priority", newPriority);
      if (newFile) formData.append("pdf", newFile);

      if (isEditing && selectedDoc) {
        // ✅ Await the update request
        const res = await instance.put(`/upload/${selectedDoc._id}`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });

        if (res.data.success) {
          toast.success("Document updated successfully!");
          setDocuments((prev) =>
            prev.map((doc) =>
              doc._id === selectedDoc._id
                ? { ...doc, name: newName, priority: newPriority } // update the fields
                : doc
            )
          );
        } else {
          toast.error(res.data.message || "Update failed");
          return; // stop here if update failed
        }
      } else {
        if (!newFile) {
          toast.error("Please select a file to upload");
          return;
        }
        const res = await instance.post(`/upload`, formData, {
          headers: { "Content-Type": "multipart/form-data" },
        });
        if (res.data.success) {
          toast.success("Document uploaded successfully!");
        } else {
          toast.error(res.data.message || "Upload failed");
          return;
        }
      }

      // ✅ Refresh the table after update/upload
      await fetchDocuments();

      // ✅ Reset form
      setShowModal(false);
      setNewFile(null);
      setNewName("");
      setNewPriority(1);
      setIsEditing(false);
      setSelectedDoc(null);
      window.location.reload()

    } catch (error) {

      toast.error(error.response?.data?.message || error.message);
    }
  };

  // Delete document
  const handleDelete = (id) => {
    toast(
      ({ closeToast }) => (
        <div>
          <p>Delete this document?</p>
          <div className="flex gap-2 mt-2">
            <button
              onClick={async () => {
                try {
                  await instance.delete(`/upload/${id}`);
                  toast.success("Document deleted successfully!");
                  setDocuments((prev) => prev.filter((doc) => doc._id !== id));
                } catch (error) {
                  toast.error(error.response?.data?.message || error.message);
                }
                closeToast();
              }}
              className="px-2 py-1 bg-red-600 text-white rounded text-sm"
            >
              Yes
            </button>
            <button
              onClick={closeToast}
              className="px-2 py-1 bg-gray-300 text-black rounded text-sm"
            >
              No
            </button>
          </div>
        </div>
      ),
      { autoClose: false }
    );
  };

  // Open edit modal
  const handleEditClick = (doc) => {
    setIsEditing(true);
    setSelectedDoc(doc);
    setNewName(doc.name);
    setNewPriority(doc.priority || 1);
    setNewFile(null);
    setShowModal(true);
  };

  // Handle sorting
  const handleSort = () => {
    const sortedDocuments = [...documents].sort((a, b) => {
      if (sortOrder === "asc") {
        return a.name.localeCompare(b.name);
      } else {
        return b.name.localeCompare(a.name);
      }
    });
    setDocuments(sortedDocuments);
    setSortOrder(sortOrder === "asc" ? "desc" : "asc");
  };

  useEffect(() => {
    fetchDocuments();
  }, []);

  // Filter documents
  const filteredDocuments = documents.filter((doc) =>
    doc.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="flex">
      <div className="flex-1 p-4 sm:p-6 lg:p-8 bg-gray-50 min-h-screen">
        <h1 className="text-lg sm:text-xl md:text-2xl font-bold">Upload Forms / Documents</h1>
        <p className="text-gray-500 mb-4 sm:mb-6 mt-1 text-xs sm:text-sm md:text-base">
          Manage / Upload your documents here
        </p>

        <div className="mb-4 sm:mb-6">
          <button
            className="bg-[rgb(var(--brand-primary))] hover:scale-102 transition-transform duration-300 text-white px-2 sm:px-5 py-1 sm:py-2 rounded-lg text-xs sm:text-sm w-full sm:w-auto"
            onClick={() => {
              setShowModal(true);
              setIsEditing(false);
              setNewName("");
              setNewPriority(1);
              setNewFile(null);
            }}
          >
            + &nbsp; Upload Document
          </button>
        </div>

        <div className="flex flex-col sm:flex-row gap-3 sm:gap-4 mb-4 sm:mb-6">
          <div className="flex items-center w-full sm:w-1/2 lg:w-2/6">
            <div className="relative w-full">
              <span className="absolute left-3 top-2 text-gray-400">
                <Search size={16} />
              </span>
              <input
                type="text"
                placeholder="Search Document"
                className="w-full rounded-lg border border-gray-200 pl-9 pr-3 py-2 text-xs sm:text-sm focus:outline-none focus:ring-1 focus:ring-gray-300 bg-[#F6FAFD]"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
              />
            </div>
          </div>

          <div className="flex gap-3 sm:gap-4">
            <button
              className="flex-1 sm:flex-none px-2 sm:px-3 py-2 border border-gray-200 rounded-lg hover:text-gray-500 text-gray-400 bg-[#F6FAFD]"
              onClick={() => {
                setSearchQuery("");
                setSpin(true);
                setTimeout(() => setSpin(false), 400);
              }}
            >
              <RotateCw
                size={16}
                className={`transform transition-transform duration-1000 ${spin ? "rotate-[360deg]" : ""}`}
              />
            </button>
          </div>
        </div>

        {/* Table */}
        <div className="bg-white rounded-lg shadow overflow-hidden">
          <div className="overflow-x-auto max-w-full">
            <table className="w-full border-collapse min-w-[600px] text-xs sm:text-sm">
              <thead>
                <tr className="bg-[rgb(var(--brand-primary))] text-white font-normal">
                  <th className="p-2 sm:p-3 text-left rounded-tl-xl font-normal whitespace-nowrap">Sl No</th>
                  <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">
                    <div className="flex items-center justify-between w-full">
                      <span>Document Name</span>
                      <ArrowUpDown size={16} className="ml-2 cursor-pointer text-white hover:scale-110 transition" onClick={handleSort} />
                    </div>
                  </th>
                  <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">View Document</th>
                  <th className="p-2 sm:p-3 text-left border-l border-[#F6FAFD] font-normal whitespace-nowrap">Priority</th>
                  <th className="p-2 sm:p-3 text-left rounded-tr-xl border-l border-white font-normal whitespace-nowrap">Action</th>
                </tr>
              </thead>
              <tbody className="bg-[#F6FAFD] text-gray-500">
                {loading ? (
                  <tr>
                    <td colSpan="5" className="text-center p-4 text-gray-400">
                      Loading...
                    </td>
                  </tr>
                ) : filteredDocuments.length > 0 ? (
                  filteredDocuments.map((doc, index) => (
                    <tr key={doc._id} className="border-b border-gray-300">
                      <td className="py-2 sm:py-3 px-2 sm:px-4 font-bold">{index + 1}</td>
                      <td className="p-2">
                        <input
                          type="text"
                          defaultValue={doc.name}
                          readOnly
                          className="w-full min-w-0 px-2 py-1 text-xs sm:text-sm bg-white rounded-md border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300"
                        />
                      </td>
                      <td className="p-2 text-center">
                        <a
                          href={`${instance.defaults.baseURL}/upload/${doc._id}/view`}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-block px-3 py-1 text-xs sm:text-sm bg-white  rounded-md  transition-colors"
                        >
                          View PDF
                        </a>
                      </td>
                      <td className="p-2">
                        <input
                          type="number"
                          defaultValue={doc.priority || 1}
                          readOnly
                          className="w-14 sm:w-16 px-2 py-1 text-xs sm:text-sm bg-white rounded-md border border-gray-200 focus:outline-none focus:ring-1 focus:ring-gray-300"
                        />
                      </td>
                      <td className="py-2 sm:py-3 px-2 sm:px-4">
                        <div className="flex items-center justify-center space-x-2">
                          <button
                            className="p-1.5 sm:p-2 bg-white rounded-md hover:bg-gray-200"
                            onClick={() => handleEditClick(doc)}
                          >
                            <Pencil size={16} className="text-gray-400" />
                          </button>
                          <button
                            className="p-1.5 sm:p-2 bg-red-500 rounded-md hover:bg-red-600"
                            onClick={() => handleDelete(doc._id)}
                          >
                            <Trash2 size={16} className="text-white" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="text-center p-4 text-gray-400">
                      No documents found
                    </td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {/* Upload / Update Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/40 backdrop-blur-sm flex items-center justify-center z-50 text-sm">
          <div className="bg-white rounded-xl shadow-lg w-[500px]">
            {/* Header Section with bg color */}
            <h2 className="text-xl font-semibold mb-4 text-center bg-[rgb(var(--brand-primary))] py-3 rounded-t-xl text-white">
              {isEditing ? "Update Document" : "Upload Document"}
            </h2>

            <div className="px-6 pb-3">
              <form onSubmit={handleUploadOrUpdate} className="space-y-4">
                <input
                  type="text"
                  placeholder="Document Name"
                  value={newName}
                  onChange={(e) => setNewName(e.target.value)}
                  className="w-full border p-3 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-300"
                  required
                />

                <Listbox value={newPriority} onChange={setNewPriority}>
                  <div className="relative">
                    <Listbox.Button className="relative w-full cursor-default rounded-md border bg-white py-3 pl-3 pr-10 text-left shadow-sm focus:outline-none focus:ring-1 focus:ring-gray-300 sm:text-sm">
                      <span className="block truncate">Priority {newPriority}</span>
                      <span className="pointer-events-none absolute inset-y-0 right-0 flex items-center pr-2">
                        <ChevronsUpDown className="h-5 w-5 text-gray-400" aria-hidden="true" />
                      </span>
                    </Listbox.Button>
                    <Transition
                      as={Fragment}
                      leave="transition ease-in duration-100"
                      leaveFrom="opacity-100"
                      leaveTo="opacity-0"
                    >
                      <Listbox.Options className="absolute z-10 mt-1 max-h-60 w-full overflow-auto rounded-md bg-white py-1 text-base shadow-lg ring-1 ring-black ring-opacity-5 focus:outline-none sm:text-sm">
                        {[1, 2, 3, 4, 5].map((num) => (
                          <Listbox.Option
                            key={num}
                            value={num}
                            className={({ active }) =>
                              `relative cursor-default select-none py-2 pl-10 pr-4 ${active ? "bg-green-100 text-green-900" : "text-gray-900"
                              }`
                            }
                          >
                            {({ selected }) => (
                              <>
                                <span className={`block truncate ${selected ? "font-medium" : "font-normal"}`}>
                                  Priority {num}
                                </span>
                                {selected ? (
                                  <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-green-600">
                                    <Check className="h-5 w-5" aria-hidden="true" />
                                  </span>
                                ) : null}
                              </>
                            )}
                          </Listbox.Option>
                        ))}
                      </Listbox.Options>
                    </Transition>
                  </div>
                </Listbox>


                <input
                  type="file"
                  accept="application/pdf"
                  onChange={(e) => setNewFile(e.target.files[0])}
                  className="w-full border p-3 rounded-md focus:outline-none focus:ring-1 focus:ring-gray-300"
                  required={!isEditing}
                />

                {/* Footer */}
                <div className="flex justify-center pt-4 gap-4">
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="px-4 py-2 border rounded-md hover:bg-gray-50"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-4 py-2 bg-green-600 text-white rounded-md hover:bg-green-700"
                  >
                    {isEditing ? "Update" : "Upload"}
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}

export default Uploads;