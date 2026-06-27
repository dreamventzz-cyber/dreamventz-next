import React, { useRef } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { cards as weddingCards } from "./WeddingCards";
import { cards as videoCards } from "./VideoCards";
import { cards as saveDateCards } from "./SaveDateCards";

const PreviewPage = () => {
  const { cardType, titleSlug } = useParams();
  const navigate = useNavigate();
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

  const handleCustomize = () => {
    navigate(`/customise/${cardType}/${titleSlug}`);
  };

  // Print functionality
  const handlePrint = () => {
    window.print();
  };

  // PDF Download functionality
  const handleDownloadPDF = async () => {
    try {
      // Dynamically import libraries
      const html2canvas = (await import('html2canvas')).default;
      const { jsPDF } = await import('jspdf');

      const element = cardRef.current;
      
      // Create canvas from the card element
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        logging: false,
        backgroundColor: '#ffffff'
      });

      const imgData = canvas.toDataURL('image/png');
      
      // Calculate dimensions for PDF (9:16 aspect ratio)
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const pdfWidth = pdf.internal.pageSize.getWidth();
      const pdfHeight = (canvas.height * pdfWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, pdfWidth, pdfHeight);
      pdf.save(`${card.title}-preview.pdf`);
    } catch (error) {
      console.error('Error generating PDF:', error);
      alert('Failed to generate PDF. Please try again.');
    }
  };

  if (!card) return <div>Card not found</div>;

  return (
    // UPDATED: Background to blue theme
    <div className="min-h-screen bg-blue-50/50 py-8">
      <div className="max-w-4xl mx-auto px-4">
        <div className="bg-white rounded-lg shadow-lg p-6">
          {/* UPDATED: Text color to Primary Dark Blue */}
          <h1 className="text-3xl font-bold text-center text-[#001B44] mb-6 print:hidden">
            {card.title}
          </h1>

          <div className="flex justify-center space-x-4 mb-8 print:hidden">
            {[1, 2, 3, 4, 5].map((page) => (
              <button
                key={page}
                className={`px-4 py-2 rounded-full ${
                  page === 1
                    ? "bg-[#0B71B9] text-white" // UPDATED: Active state to Accent Blue
                    : "bg-gray-200 text-gray-600 hover:bg-gray-300"
                }`}
              >
                Page {page}
              </button>
            ))}
          </div>

          <div 
            ref={cardRef}
            className="aspect-[9/16] max-w-sm mx-auto rounded-lg overflow-hidden shadow-lg print:shadow-none"
          >
            <img
              src={card.image}
              alt={card.title}
              className="w-full h-full object-cover"
            />
          </div>

          <div className="mt-8 flex flex-col sm:flex-row gap-4 justify-center items-center print:hidden">
            <button
              onClick={handlePrint}
              // UPDATED: Button color to Accent Blue, Hover to Primary Dark
              className="bg-[#0B71B9] text-white px-6 py-3 rounded-lg font-semibold hover:bg-[#001B44] transition-colors flex items-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"
                />
              </svg>
              Print Card
            </button>

            <button
              onClick={handleDownloadPDF}
              className="bg-green-600 text-white px-6 py-3 rounded-lg font-semibold hover:bg-green-700 transition-colors flex items-center gap-2"
            >
              <svg
                className="w-5 h-5"
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
              >
                <path
                  strokeLinecap="round"
                  strokeLinejoin="round"
                  strokeWidth={2}
                  d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                />
              </svg>
              Download PDF
            </button>

            <button
              onClick={handleCustomize}
              // UPDATED: Button color to Accent Blue, Hover to Primary Dark
              className="bg-[#0B71B9] text-white px-8 py-3 rounded-lg font-semibold hover:bg-[#001B44] transition-colors"
            >
              Customise the card
            </button>
          </div>
        </div>
      </div>

      <style jsx>{`
        @media print {
          body {
            margin: 0;
            padding: 0;
          }
          .print\\:hidden {
            display: none !important;
          }
          .print\\:shadow-none {
            box-shadow: none !important;
          }
        }
      `}</style>
    </div>
  );
};

export default PreviewPage;