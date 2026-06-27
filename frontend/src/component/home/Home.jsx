import React, { useState } from 'react';
import Chooseus from "../Choose/Chooseus";
import Banner from "../Banner/Banner";
import ConsultationModal from '../../components/ConsultationModal';


const Home = () => {
  const [isModalOpen, setIsModalOpen] = useState(false);

  return (
    <div className="min-h-screen">
      <Banner />
      <div className="text-center my-8">
        <button
          onClick={() => setIsModalOpen(true)}
          className="bg-purple-600 text-white font-bold py-3 px-8 rounded-full hover:bg-purple-700 transition duration-300"
        >
          Book Free Consultation
        </button>
      </div>
      <Chooseus />
      <div className="mb-8" />
      <ConsultationModal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
      />
    </div>
  );
};

export default Home;
