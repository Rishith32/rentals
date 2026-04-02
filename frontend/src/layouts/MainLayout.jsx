import React from 'react';
import Navbar from '../components/Navbar';
import Footer from '../components/Footer';
import AppRoutes from '../routes/AppRoutes';

const MainLayout = () => {
  return (
    <>
      <Navbar />
      <div className="flex-grow flex flex-col pt-0">
        <AppRoutes />
      </div>
      <Footer />
    </>
  );
};

export default MainLayout;
