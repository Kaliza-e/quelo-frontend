import React from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';
import { QueloLogo } from '../components/brand/QueloBrand';

const NotFound = () => {
  return (
    <div className="min-h-screen bg-[#F8FAF9] flex flex-col items-center justify-center p-6 text-center">
      <div className="w-full max-w-md quelo-card p-8 sm:p-10 space-y-6">
        <div className="flex justify-center">
          <QueloLogo size="md" showTagline />
        </div>

        <div>
          <span className="text-4xl font-extrabold text-[#14B8A6] block mb-1">404</span>
          <h1 className="text-xl font-extrabold text-[#082D2B]">Page Not Found</h1>
          <p className="text-xs sm:text-sm text-[#64748B] mt-2">
            The screen or service you requested does not exist on quelo.
          </p>
        </div>

        <Link to="/home" className="quelo-btn-primary w-full py-3">
          <ArrowLeft className="w-4 h-4 text-[#14B8A6]" />
          <span>Return to Home</span>
        </Link>
      </div>
    </div>
  );
};

export default NotFound;
