import React from 'react';
import { useNavigate, Navigate } from 'react-router-dom';

const Landing = () => {
  const navigate = useNavigate();

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const activeBusiness = typeof window !== 'undefined' ? localStorage.getItem('activeBusiness') : null;

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  if (activeBusiness) {
    return <Navigate to="/dashboard" replace />;
  }

  const features = [
    { name: 'Purchase Orders', desc: 'Order goods', icon: 
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 3h2l.4 2M7 13h10l4-8H5.4M7 13L5.4 5M7 13l-2.293 2.293c-.63.63-.184 1.707.707 1.707H17m0 0a2 2 0 100 4 2 2 0 000-4zm-8 2a2 2 0 11-4 0 2 2 0 014 0z" /></svg> 
    },
    { name: 'Purchase Bills', desc: 'Supplier invoices', icon: 
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" /></svg> 
    },
    { name: 'Sales Invoices', desc: 'Customer billing', icon: 
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8c-1.657 0-3 .895-3 2s1.343 2 3 2 3 .895 3 2-1.343 2-3 2m0-8c1.11 0 2.08.402 2.599 1M12 8V7m0 1v8m0 0v1m0-1c-1.11 0-2.08-.402-2.599-1M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg> 
    },
    { name: 'Bank Receipts', desc: 'Money received', icon: 
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg> 
    },
    { name: 'Bank Payments', desc: 'Money paid', icon: 
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z" /></svg> 
    },
    { name: 'Expense Tracking', desc: 'Monitor costs', icon: 
      <svg className="w-5 h-5 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M13 17h8m0 0V9m0 8l-8-8-4 4-6-6" /></svg> 
    },
  ];

  const flowSteps = [
    { label: 'Purchase' },
    { label: 'Stock' },
    { label: 'Sales' },
    { label: 'Payment' },
    { label: 'Profit Tracking' },
  ];

  return (
    <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6 font-sans">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        {/* Left Side Content */}
        <div className="space-y-10 animate-fade-in-up">
          <div className="space-y-4">
            <h1 className="text-4xl md:text-5xl font-extrabold tracking-tight text-slate-900 leading-tight">
              Smart Business <br/>
              <span className="text-blue-600">Management System</span>
            </h1>
            <p className="text-lg text-slate-600 max-w-xl">
              Manage purchase, sales, expenses, and bank transactions in one unified, automated place.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((feature, idx) => (
              <div key={idx} className="flex items-start space-x-4 bg-white p-4 rounded-2xl shadow-sm border border-slate-100 hover:shadow-md transition-shadow">
                <div className="bg-blue-50 p-2.5 rounded-xl shrink-0">
                  {feature.icon}
                </div>
                <div>
                  <h3 className="font-semibold text-slate-900 text-sm">{feature.name}</h3>
                  <p className="text-slate-500 text-xs mt-0.5">{feature.desc}</p>
                </div>
              </div>
            ))}
          </div>

          {/* Flow Section */}
          <div className="bg-white p-6 rounded-2xl shadow-sm border border-slate-100">
            <h4 className="text-sm font-semibold text-slate-800 mb-4 uppercase tracking-wider">Business Flow</h4>
            <div className="flex flex-wrap items-center gap-2 md:gap-4 text-sm font-medium text-slate-600">
              {flowSteps.map((step, idx) => (
                <React.Fragment key={idx}>
                  <span className="bg-slate-100 px-3 py-1.5 rounded-lg text-slate-700">{step.label}</span>
                  {idx < flowSteps.length - 1 && (
                    <svg className="w-4 h-4 text-slate-300" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M14 5l7 7m0 0l-7 7m7-7H3"/></svg>
                  )}
                </React.Fragment>
              ))}
            </div>
          </div>
        </div>

        {/* Right Side Content / Call to Action */}
        <div className="flex flex-col items-center lg:items-end justify-center lg:justify-end h-full">
          <div className="relative group cursor-pointer" onClick={() => navigate('/business-select')}>
            <div className="absolute -inset-1 bg-gradient-to-r from-blue-600 to-indigo-600 rounded-full blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
            <button className="relative flex items-center space-x-3 bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-full font-semibold text-lg shadow-xl shadow-blue-600/30 transition-all transform group-hover:scale-105 active:scale-95 text-nowrap">
              <span>Continue</span>
              <svg className="w-5 h-5 group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M14 5l7 7m0 0l-7 7m7-7H3" /></svg>
            </button>
          </div>
          <p className="mt-4 text-sm text-slate-400">Secure & Seamless Management</p>
        </div>

      </div>
    </div>
  );
};

export default Landing;
