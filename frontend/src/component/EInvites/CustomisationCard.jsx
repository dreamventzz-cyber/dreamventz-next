import React, { useState, useEffect, useReducer, useRef } from "react";
import { useParams, useNavigate, useLocation } from "react-router-dom";
import { cards as weddingCards } from "./WeddingCards";
import { cards as videoCards } from "./VideoCards";
import { cards as saveDateCards } from "./SaveDateCards";
import { useSelector } from "react-redux";

const historyReducer = (state, action) => {
  switch (action.type) {
    case "UPDATE":
      return {
        past: [...state.past, state.present],
        present: action.data,
        future: [],
      };
    case "UNDO":
      if (state.past.length === 0) return state;
      return {
        past: state.past.slice(0, -1),
        present: state.past[state.past.length - 1],
        future: [state.present, ...state.future],
      };
    case "LOAD_DRAFT":
      return {
        past: [],
        present: action.data,
        future: [],
      };
    default:
      return state;
  }
};

const DEFAULT_STATE = {
  past: [],
  present: {
    page1: {
      names: "Anjali & Rahul",
      date: "August 27, 2025",
      venue: "RAMBAGH, JAIPUR",
      textColor: "#FFFFFF",
      events: {
        haldi: { time: "10 AM ONWARDS" },
        mehndi: { time: "6PM ONWARDS" },
      },
    },
    page2: { textColor: "#FFFFFF" },
    page3: { textColor: "#FFFFFF" },
    page4: { textColor: "#FFFFFF" },
    page5: { textColor: "#FFFFFF" },
  },
  future: [],
};

const COLOR_PRESETS = [
  { name: "White", value: "#FFFFFF" },
  { name: "Black", value: "#000000" },
  { name: "Gold", value: "#FFD700" },
  { name: "Rose Gold", value: "#B76E79" },
  { name: "Blue", value: "#0B71B9" },
  { name: "Red", value: "#EF4444" },
  { name: "Maroon", value: "#800020" },
  { name: "Orange", value: "#F97316" },
  { name: "Yellow", value: "#FBBF24" },
  { name: "Green", value: "#10B981" },
  { name: "Bright Blue", value: "#3B82F6" },
  { name: "Purple", value: "#A855F7" },
  { name: "Lavender", value: "#E6E6FA" },
  { name: "Silver", value: "#C0C0C0" },
  { name: "Navy", value: "#1E3A8A" },
  { name: "Teal", value: "#14B8A6" },
];

const CustomisationCard = () => {
  const user = useSelector((state) => state.auth.user);
  const { cardType, titleSlug } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [currentPage, setCurrentPage] = useState(1);
  const [editMode, setEditMode] = useState(false);
  const [history, dispatch] = useReducer(historyReducer, DEFAULT_STATE);
  const [showSubmitModal, setShowSubmitModal] = useState(false);
  const [showColorPicker, setShowColorPicker] = useState(false);
  const [clientLocation, setClientLocation] = useState("");
  const [draftId, setDraftId] = useState(null);
  const [showSaveNotification, setShowSaveNotification] = useState(false);
  const [submittedOrder, setSubmittedOrder] = useState(null); // null = input screen, object = success screen
  const [isSubmitting, setIsSubmitting] = useState(false);
  const cardRef = useRef(null);

  const getCurrentCard = () => {
    const titleToFind = titleSlug.replace(/-/g, " ");
    switch (cardType) {
      case "wedding":
        return weddingCards.find(
          (card) => card.title.toLowerCase() === titleToFind.toLowerCase()
        );
      case "video":
        return videoCards.find(
          (card) => card.title.toLowerCase() === titleToFind.toLowerCase()
        );
      case "save-date":
        return saveDateCards.find(
          (card) => card.title.toLowerCase() === titleToFind.toLowerCase()
        );
      default:
        return null;
    }
  };

  const card = getCurrentCard();

  useEffect(() => {
    const params = new URLSearchParams(location.search);
    const page = parseInt(params.get("page")) || 1;
    const draftIdParam = params.get("draftId");
    setCurrentPage(page);
    if (draftIdParam) {
      loadDraft(draftIdParam);
      setDraftId(draftIdParam);
    }
  }, [location]);

  const loadDraft = (id) => {
    try {
      const savedDrafts = localStorage.getItem("cardDrafts");
      if (savedDrafts) {
        const drafts = JSON.parse(savedDrafts);
        const draft = drafts.find((d) => d.id === id);
        if (draft && draft.customizationData) {
          dispatch({ type: "LOAD_DRAFT", data: draft.customizationData });
        }
      }
    } catch (error) {
      console.error("Error loading draft:", error);
    }
  };

  const handlePageChange = (pageNumber) => {
    setCurrentPage(pageNumber);
    const params = new URLSearchParams(location.search);
    params.set("page", pageNumber);
    navigate(`${location.pathname}?${params.toString()}`);
  };

  const handleEdit = (field, value, eventType = null) => {
    let newData = { ...history.present };
    const currentPageData = newData[`page${currentPage}`] || {};
    if (eventType) {
      newData[`page${currentPage}`] = {
        ...currentPageData,
        events: {
          ...(currentPageData.events || {}),
          [eventType]: {
            ...(currentPageData.events?.[eventType] || {}),
            time: value,
          },
        },
      };
    } else {
      newData[`page${currentPage}`] = {
        ...currentPageData,
        [field]: value,
      };
    }
    dispatch({ type: "UPDATE", data: newData });
  };

  const handleColorChange = (color) => {
    handleEdit("textColor", color);
    setShowColorPicker(false);
  };

  const handleUndo = () => {
    dispatch({ type: "UNDO" });
  };

  const handleSave = () => {
    setEditMode(false);
  };

  const handleSaveDraft = () => {
    try {
      const existingDrafts = localStorage.getItem("cardDrafts");
      let drafts = existingDrafts ? JSON.parse(existingDrafts) : [];
      const draftData = {
        id: draftId || `draft_${Date.now()}`,
        cardType,
        cardTitle: card.title,
        titleSlug,
        cardImage: card.image,
        customizationData: history.present,
        lastModified: new Date().toISOString(),
      };
      const existingDraftIndex = drafts.findIndex((d) => d.id === draftData.id);
      if (existingDraftIndex !== -1) {
        drafts[existingDraftIndex] = draftData;
      } else {
        drafts.push(draftData);
        setDraftId(draftData.id);
      }
      localStorage.setItem("cardDrafts", JSON.stringify(drafts));
      setShowSaveNotification(true);
      setTimeout(() => setShowSaveNotification(false), 3000);
    } catch (error) {
      console.error("Error saving draft:", error);
      alert("Failed to save draft. Please try again.");
    }
  };

  const handlePrint = () => {
    window.print();
  };

  const handleDownloadPDF = async () => {
    try {
      const html2canvas = (await import("html2canvas")).default;
      const { jsPDF } = await import("jspdf");
      const element = cardRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: "#ffffff",
      });
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({ orientation: "portrait", unit: "mm", format: "a4" });
      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;
      pdf.addImage(imgData, "PNG", 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${card.title}-page${currentPage}.pdf`);
    } catch (error) {
      console.error("Error generating PDF:", error);
      alert("Failed to generate PDF. Please try again.");
    }
  };

  const handleSubmitToPrinter = () => {
    setSubmittedOrder(null); // always start at input screen
    setShowSubmitModal(true);
  };

  const handleConfirmSubmit = async () => {
    setIsSubmitting(true);
    try {
      const response = await fetch(
        `${process.env.NEXT_PUBLIC_BACKEND_URL}/print-orders/submit`,
        {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            cardType,
            cardTitle: card.title,
            customizationData: history.present,
            clientLocation,
            pdfUrl: null,
          }),
        }
      );
      const data = await response.json();
      if (!response.ok) throw new Error(data.message);

      // Transition to success screen with full details
      setSubmittedOrder({
        vendor: data.assignedVendor || null,
        cardTitle: card.title,
        cardType,
        location: clientLocation,
        orderId: data.orderId || data._id || "N/A",
      });
    } catch (error) {
      console.error(error);
      alert(error.message || "Something went wrong");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCloseSubmitModal = () => {
    setShowSubmitModal(false);
    setSubmittedOrder(null);
    setClientLocation("");
  };

  const CustomizationTools = () => (
    <div className="fixed bottom-0 left-0 right-0 bg-white shadow-lg p-4 border-t border-gray-200 print:hidden">
      <div className="max-w-4xl mx-auto">
        <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-4">
          <div className="flex space-x-2">
            <button
              className={`p-2 rounded-lg ${editMode ? "bg-[#0B71B9]/10" : "hover:bg-gray-100"}`}
              title="Edit Text"
              onClick={() => setEditMode(!editMode)}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.232 5.232l3.536 3.536m-2.036-5.036a2.5 2.5 0 113.536 3.536L6.5 21.036H3v-3.572L16.732 3.732z" />
              </svg>
            </button>
            <button
              className={`p-2 rounded-lg hover:bg-gray-100 ${history.past.length === 0 ? "opacity-50 cursor-not-allowed" : ""}`}
              title="Undo"
              onClick={handleUndo}
              disabled={history.past.length === 0}
            >
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
              </svg>
            </button>
          </div>
          <div className="flex space-x-2">
            <button className="p-2 rounded-lg hover:bg-gray-100" title="Change Text Color" onClick={() => setShowColorPicker(true)}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21a4 4 0 01-4-4V5a2 2 0 012-2h4a2 2 0 012 2v12a4 4 0 01-4 4zm0 0h12a2 2 0 002-2v-4a2 2 0 00-2-2h-2.343M11 7.343l1.657-1.657a2 2 0 012.828 0l2.829 2.829a2 2 0 010 2.828l-8.486 8.485M7 17h.01" />
              </svg>
            </button>
          </div>
          <div className="flex space-x-2">
            <button className="p-2 rounded-lg hover:bg-gray-100" title="Print" onClick={handlePrint}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
              </svg>
            </button>
            <button className="p-2 rounded-lg hover:bg-gray-100" title="Download PDF" onClick={handleDownloadPDF}>
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
            </button>
          </div>
        </div>
        <div className="flex flex-col md:flex-row justify-between items-center gap-4">
          <button
            onClick={handleSaveDraft}
            className="w-full md:w-auto px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 flex items-center justify-center gap-2"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M8 7H5a2 2 0 00-2 2v9a2 2 0 002 2h14a2 2 0 002-2V9a2 2 0 00-2-2h-3m-1 4l-3 3m0 0l-3-3m3 3V4" />
            </svg>
            Save Draft
          </button>
          <div className="flex gap-4 w-full md:w-auto">
            <button onClick={handleSubmitToPrinter} className="flex-1 md:flex-none px-6 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700">
              Submit to Printer
            </button>
            <button onClick={handleSave} className="flex-1 md:flex-none px-6 py-2 bg-[#0B71B9] text-white rounded-lg hover:bg-[#0B71B9]/80">
              {editMode ? "Save Changes" : "Edit"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );

  if (!card) return <div>Card not found</div>;

  const currentPageData = history.present[`page${currentPage}`] || {};
  const textColor = currentPageData.textColor || "#FFFFFF";

  return (
    <div className="min-h-screen bg-gray-50 py-8 pb-24">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          <h1 className="text-3xl font-bold text-center text-gray-800 mb-6 print:hidden">
            {card.title}
          </h1>

          <div className="flex justify-center space-x-4 mb-8 print:hidden">
            {[1, 2, 3, 4, 5].map((page) => (
              <button
                key={page}
                onClick={() => handlePageChange(page)}
                className={`px-4 py-2 rounded-full ${
                  page === currentPage
                    ? "bg-[#0B71B9] text-white"
                    : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                }`}
              >
                Page {page}
              </button>
            ))}
          </div>

          <div
            ref={cardRef}
            className="aspect-[9/16] max-w-sm mx-auto rounded-lg overflow-hidden shadow-lg relative print:shadow-none"
          >
            <img src={card.image} alt={card.title} className="w-full h-full object-cover" />
            <div className="absolute inset-0 flex flex-col items-center justify-center" style={{ color: textColor }}>
              {editMode ? (
                <>
                  <input
                    type="text"
                    value={currentPageData.names || ""}
                    onChange={(e) => handleEdit("names", e.target.value)}
                    style={{ color: textColor, borderBottomColor: textColor }}
                    className="text-4xl font-script mb-4 bg-transparent border-b text-center"
                    placeholder={currentPage === 1 ? "Enter Names" : ""}
                  />
                  <input
                    type="text"
                    value={currentPageData.date || ""}
                    onChange={(e) => handleEdit("date", e.target.value)}
                    style={{ color: textColor, borderBottomColor: textColor }}
                    className="text-xl mb-2 bg-transparent border-b text-center"
                    placeholder={currentPage === 1 ? "Enter Date" : ""}
                  />
                  <input
                    type="text"
                    value={currentPageData.venue || ""}
                    onChange={(e) => handleEdit("venue", e.target.value)}
                    style={{ color: textColor, borderBottomColor: textColor }}
                    className="text-lg bg-transparent border-b text-center"
                    placeholder={currentPage === 1 ? "Enter Venue" : ""}
                  />
                  {currentPage === 1 && (
                    <div className="mt-4 space-y-2">
                      <div className="flex items-center space-x-2">
                        <span>Haldi:</span>
                        <input
                          type="text"
                          value={currentPageData.events?.haldi?.time || ""}
                          onChange={(e) => handleEdit("time", e.target.value, "haldi")}
                          style={{ color: textColor, borderBottomColor: textColor }}
                          className="bg-transparent border-b text-center"
                        />
                      </div>
                      <div className="flex items-center space-x-2">
                        <span>Mehndi:</span>
                        <input
                          type="text"
                          value={currentPageData.events?.mehndi?.time || ""}
                          onChange={(e) => handleEdit("time", e.target.value, "mehndi")}
                          style={{ color: textColor, borderBottomColor: textColor }}
                          className="bg-transparent border-b text-center"
                        />
                      </div>
                    </div>
                  )}
                </>
              ) : (
                <>
                  {currentPageData.names && (
                    <h2 className="text-4xl font-script mb-4">{currentPageData.names}</h2>
                  )}
                  {currentPageData.date && (
                    <div className="text-xl mb-2">{currentPageData.date}</div>
                  )}
                  {currentPageData.venue && (
                    <div className="text-lg">{currentPageData.venue}</div>
                  )}
                  {currentPage === 1 && currentPageData.events && (
                    <div className="mt-4">
                      {currentPageData.events.haldi && (
                        <div>Haldi: {currentPageData.events.haldi.time}</div>
                      )}
                      {currentPageData.events.mehndi && (
                        <div>Mehndi: {currentPageData.events.mehndi.time}</div>
                      )}
                    </div>
                  )}
                </>
              )}
            </div>
          </div>

          <CustomizationTools />
        </div>
      </div>

      {/* ── Submit to Printer Modal ── */}
      {showSubmitModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-2xl max-w-md w-full mx-auto shadow-2xl overflow-hidden">

            {!submittedOrder ? (
              /* ── Step 1: Location Input Screen ── */
              <div className="p-8">
                <div className="flex items-center gap-3 mb-2">
                  <div className="w-10 h-10 bg-[#0B71B9]/10 rounded-full flex items-center justify-center flex-shrink-0">
                    <svg className="w-5 h-5 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-[#001B44]">Submit to Printer</h2>
                </div>
                <p className="text-gray-500 text-sm mb-6 pl-13">
                  Enter your city to find the nearest printer for your{" "}
                  <span className="font-semibold text-[#0B71B9]">{card.title}</span> card.
                </p>
                <input
                  type="text"
                  value={clientLocation}
                  onChange={(e) => setClientLocation(e.target.value)}
                  onKeyDown={(e) => e.key === "Enter" && clientLocation.trim() && !isSubmitting && handleConfirmSubmit()}
                  placeholder="e.g. Mumbai, Jaipur, Delhi..."
                  autoFocus
                  className="w-full px-4 py-3 border border-gray-200 rounded-xl mb-6 focus:outline-none focus:ring-2 focus:ring-[#0B71B9] bg-gray-50 text-[#001B44] placeholder-gray-400"
                />
                <div className="flex gap-3">
                  <button
                    onClick={handleCloseSubmitModal}
                    className="flex-1 px-4 py-3 bg-gray-100 text-gray-600 rounded-xl hover:bg-gray-200 font-medium transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleConfirmSubmit}
                    disabled={!clientLocation.trim() || isSubmitting}
                    className="flex-1 px-4 py-3 bg-[#0B71B9] text-white rounded-xl hover:bg-[#001B44] disabled:opacity-50 disabled:cursor-not-allowed font-semibold transition-colors flex items-center justify-center gap-2"
                  >
                    {isSubmitting ? (
                      <>
                        <svg className="animate-spin w-4 h-4" fill="none" viewBox="0 0 24 24">
                          <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                          <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
                        </svg>
                        Submitting...
                      </>
                    ) : (
                      "Submit Order"
                    )}
                  </button>
                </div>
              </div>
            ) : (
              /* ── Step 2: Success Screen with Vendor Details ── */
              <div>
                {/* Green success header */}
                <div className="bg-gradient-to-r from-green-500 to-emerald-500 px-8 py-6 flex flex-col items-center">
                  <div className="w-14 h-14 bg-white/20 rounded-full flex items-center justify-center mb-3">
                    <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M5 13l4 4L19 7" />
                    </svg>
                  </div>
                  <h2 className="text-xl font-bold text-white">Order Submitted!</h2>
                  <p className="text-green-100 text-sm mt-1">Your card has been sent to the printer</p>
                </div>

                <div className="p-6 space-y-4">
                  {/* Order Details Block */}
                  <div className="bg-blue-50 rounded-xl p-4">
                    <p className="text-xs font-bold text-[#0B71B9] uppercase tracking-wider mb-3">Order Details</p>
                    <div className="space-y-2.5">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Order ID</span>
                        <span className="font-bold text-[#001B44] font-mono">
                          #{String(submittedOrder.orderId).slice(-8).toUpperCase()}
                        </span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Card Name</span>
                        <span className="font-semibold text-[#001B44]">{submittedOrder.cardTitle}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Card Type</span>
                        <span className="font-semibold text-[#001B44] capitalize">{submittedOrder.cardType}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-gray-500">Your Location</span>
                        <span className="font-semibold text-[#001B44]">{submittedOrder.location}</span>
                      </div>
                    </div>
                  </div>

                  {/* Assigned Printer Vendor Block */}
                  {submittedOrder.vendor ? (
                    <div className="border border-gray-200 rounded-xl p-4">
                      <p className="text-xs font-bold text-gray-400 uppercase tracking-wider mb-3">Assigned Printer</p>
                      {/* Vendor header row */}
                      <div className="flex items-center gap-3 mb-4">
                        <div className="w-11 h-11 bg-[#0B71B9] rounded-full flex items-center justify-center flex-shrink-0 text-white font-bold text-lg">
                          {submittedOrder.vendor.name?.charAt(0)}
                        </div>
                        <div className="flex-1 min-w-0">
                          <p className="font-bold text-[#001B44] truncate">{submittedOrder.vendor.name}</p>
                          <p className="text-xs text-gray-500">{submittedOrder.vendor.location}</p>
                        </div>
                        {/* Rating pill */}
                        <div className="flex items-center gap-1 bg-yellow-50 border border-yellow-200 px-2.5 py-1 rounded-full flex-shrink-0">
                          <svg className="w-3.5 h-3.5 text-yellow-500" fill="currentColor" viewBox="0 0 20 20">
                            <path d="M9.049 2.927c.3-.921 1.603-.921 1.902 0l1.07 3.292a1 1 0 00.95.69h3.462c.969 0 1.371 1.24.588 1.81l-2.8 2.034a1 1 0 00-.364 1.118l1.07 3.292c.3.921-.755 1.688-1.54 1.118l-2.8-2.034a1 1 0 00-1.175 0l-2.8 2.034c-.784.57-1.838-.197-1.539-1.118l1.07-3.292a1 1 0 00-.364-1.118L2.98 8.72c-.783-.57-.38-1.81.588-1.81h3.461a1 1 0 00.951-.69l1.07-3.292z" />
                          </svg>
                          <span className="text-xs font-bold text-yellow-700">{submittedOrder.vendor.rating}</span>
                        </div>
                      </div>
                      {/* Contact links */}
                      <div className="space-y-2">
                        <a
                          href={`mailto:${submittedOrder.vendor.email}`}
                          className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-[#0B71B9] transition-colors group"
                        >
                          <div className="w-7 h-7 bg-gray-100 group-hover:bg-[#0B71B9]/10 rounded-lg flex items-center justify-center transition-colors">
                            <svg className="w-3.5 h-3.5 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 8l7.89 5.26a2 2 0 002.22 0L21 8M5 19h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v10a2 2 0 002 2z" />
                            </svg>
                          </div>
                          {submittedOrder.vendor.email}
                        </a>
                        <a
                          href={`tel:${submittedOrder.vendor.phone}`}
                          className="flex items-center gap-2.5 text-sm text-gray-600 hover:text-[#0B71B9] transition-colors group"
                        >
                          <div className="w-7 h-7 bg-gray-100 group-hover:bg-[#0B71B9]/10 rounded-lg flex items-center justify-center transition-colors">
                            <svg className="w-3.5 h-3.5 text-[#0B71B9]" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                            </svg>
                          </div>
                          {submittedOrder.vendor.phone}
                        </a>
                      </div>
                    </div>
                  ) : (
                    /* No vendor found fallback */
                    <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 flex gap-3">
                      <svg className="w-5 h-5 text-amber-500 flex-shrink-0 mt-0.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 16h-1v-4h-1m1-4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" />
                      </svg>
                      <p className="text-sm text-amber-800">
                        No printer found near <strong>{submittedOrder.location}</strong>. Our team will review your order and reach out to you shortly.
                      </p>
                    </div>
                  )}

                  <button
                    onClick={handleCloseSubmitModal}
                    className="w-full px-6 py-3 bg-[#0B71B9] text-white rounded-xl hover:bg-[#001B44] font-semibold transition-colors"
                  >
                    Done
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      )}

      {/* ── Color Picker Modal ── */}
      {showColorPicker && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
          <div className="bg-white rounded-lg p-6 max-w-md w-full max-h-[90vh] overflow-y-auto">
            <div className="flex justify-between items-center mb-4">
              <h2 className="text-2xl font-bold">Choose Text Color</h2>
              <button onClick={() => setShowColorPicker(false)} className="text-gray-500 hover:text-gray-700">
                <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>

            <div className="mb-6">
              <p className="text-sm text-gray-600 mb-2">Current Color:</p>
              <div className="flex items-center gap-3">
                <div className="w-16 h-16 rounded-lg border-2 border-gray-300 shadow-sm" style={{ backgroundColor: textColor }} />
                <div>
                  <p className="font-semibold text-lg">{textColor.toUpperCase()}</p>
                  <p className="text-sm text-gray-500">
                    {COLOR_PRESETS.find((c) => c.value === textColor)?.name || "Custom"}
                  </p>
                </div>
              </div>
            </div>

            <div className="mb-6">
              <p className="text-sm font-semibold text-gray-700 mb-3">Preset Colors:</p>
              <div className="grid grid-cols-4 gap-3">
                {COLOR_PRESETS.map((color) => (
                  <button
                    key={color.value}
                    onClick={() => handleColorChange(color.value)}
                    className={`flex flex-col items-center gap-2 p-2 rounded-lg hover:bg-gray-50 transition-colors ${
                      textColor === color.value ? "ring-2 ring-[#0B71B9] bg-[#0B71B9]/10" : ""
                    }`}
                    title={color.name}
                  >
                    <div className="w-12 h-12 rounded-lg border-2 border-gray-300 shadow-sm" style={{ backgroundColor: color.value }} />
                    <span className="text-xs text-gray-600 text-center leading-tight">{color.name}</span>
                  </button>
                ))}
              </div>
            </div>

            <div>
              <p className="text-sm font-semibold text-gray-700 mb-3">Custom Color:</p>
              <div className="flex items-center gap-3">
                <input
                  type="color"
                  value={textColor}
                  onChange={(e) => handleColorChange(e.target.value)}
                  className="w-20 h-12 rounded-lg border-2 border-gray-300 cursor-pointer"
                />
                <input
                  type="text"
                  value={textColor}
                  onChange={(e) => {
                    const value = e.target.value;
                    if (/^#[0-9A-Fa-f]{0,6}$/.test(value)) {
                      handleEdit("textColor", value);
                    }
                  }}
                  placeholder="#FFFFFF"
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-[#0B71B9]"
                />
              </div>
              <p className="text-xs text-gray-500 mt-2">
                Enter a hex color code (e.g., #FF5733) or use the color picker
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Save Notification ── */}
      {showSaveNotification && (
        <div className="fixed top-4 right-4 bg-green-500 text-white px-6 py-3 rounded-lg shadow-lg z-50 animate-fade-in-down">
          <div className="flex items-center gap-2">
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
            Draft saved successfully!
          </div>
        </div>
      )}

      <style>{`
        @media print {
          body { margin: 0; padding: 0; }
          .print\\:hidden { display: none !important; }
          .print\\:shadow-none { box-shadow: none !important; }
        }
        @keyframes fade-in-down {
          from { opacity: 0; transform: translateY(-10px); }
          to { opacity: 1; transform: translateY(0); }
        }
        .animate-fade-in-down { animation: fade-in-down 0.3s ease-out; }
      `}</style>
    </div>
  );
};

export default CustomisationCard;