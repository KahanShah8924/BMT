import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import api from '../api/axios';

const BusinessSelect = () => {
  const navigate = useNavigate();
  const [businesses, setBusinesses] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(false);

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;
  const activeBusiness = typeof window !== 'undefined' ? localStorage.getItem('activeBusiness') : null;

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  const fetchBusinesses = useCallback(async () => {
    try {
      setLoading(true);
      setError(false);
      
      const res = await api.get('/business');
      let fetchedBusinesses = res.data?.businesses || [];

      const businessesWithSales = await Promise.all(
        fetchedBusinesses.map(async (business) => {
           try {
              const salesRes = await api.get(`/business/${business._id}/yearly-sales`);
              return { ...business, yearlySales: salesRes.data || [] };
           } catch (err) {
              return { ...business, yearlySales: [] };
           }
        })
      );
      
      setBusinesses(businessesWithSales);

    } catch (error) {
      console.error("Failed to fetch businesses.", error);
      setError(true);
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!activeBusiness) {
      fetchBusinesses();
    }
  }, [fetchBusinesses, activeBusiness]);

  if (activeBusiness) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleSelectBusiness = (businessId) => {
    localStorage.setItem('activeBusiness', businessId);
    navigate('/dashboard');
  };

  const handleAddBusiness = () => {
    navigate('/create-business');
  };

  const formatCurrency = (amount) => {
    return new Intl.NumberFormat('en-US', {
      style: 'currency',
      currency: 'INR', // Indian Rupee as specified in prompt examples
      maximumFractionDigits: 0
    }).format(amount);
  };

  // ERROR HANDLING
  if (error) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans space-y-6">
        <div className="bg-red-50 p-6 rounded-full shadow-sm border border-red-100">
           <svg className="w-12 h-12 text-red-500" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 8v4m0 4h.01M21 12a9 9 0 11-18 0 9 9 0 0118 0z" /></svg>
        </div>
        <p className="text-xl text-slate-800 font-semibold max-w-md text-center">
           Failed to load businesses. Please try again.
        </p>
        <button 
           onClick={fetchBusinesses}
           className="bg-slate-800 hover:bg-slate-900 text-white px-8 py-3 rounded-full font-medium transition-colors shadow-lg">
           Retry
        </button>
      </div>
    );
  }

  // EMPTY STATE UI
  if (!loading && businesses.length === 0) {
    return (
      <div className="min-h-screen bg-slate-50 flex flex-col items-center justify-center font-sans space-y-6">
        <div className="bg-white p-6 rounded-full shadow-sm border border-slate-100">
           <svg className="w-16 h-16 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4"/></svg>
        </div>
        <p className="text-xl text-slate-600 font-semibold max-w-md text-center">
           No businesses found.
        </p>
        <button 
           onClick={handleAddBusiness}
           className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-3 rounded-full font-medium transition-colors shadow-lg shadow-blue-600/30">
           Create one to get started
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-slate-50 font-sans p-6 md:p-12">
      <div className="max-w-6xl mx-auto space-y-8 animate-fade-in-up">
        
        <div className="flex flex-col md:flex-row justify-between items-start md:items-center space-y-4 md:space-y-0">
          <div>
            <h1 className="text-3xl font-extrabold text-slate-900 tracking-tight">Select Business</h1>
            <p className="text-slate-500 mt-1">Choose an organization to continue to the dashboard.</p>
          </div>
          <button 
            onClick={handleAddBusiness}
            className="flex items-center space-x-2 bg-white text-blue-600 hover:bg-slate-50 border border-slate-200 px-5 py-2.5 rounded-xl font-medium shadow-sm transition-all focus:ring-2 focus:ring-blue-500 focus:outline-none"
          >
            <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24" xmlns="http://www.w3.org/2000/svg"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2.5} d="M12 4v16m8-8H4" /></svg>
            <span>Add Business</span>
          </button>
        </div>

        {/* LOADING STATE SKELETONS */}
        {loading ? (
           <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
             {[1, 2, 3].map((skeleton) => (
               <div key={skeleton} className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 flex flex-col justify-between h-48 animate-pulse">
                 <div>
                   <div className="flex justify-between items-start">
                     <div className="space-y-3 w-full">
                       <div className="h-6 bg-slate-200 rounded-md w-2/3"></div>
                       <div className="h-4 bg-slate-100 rounded-md w-1/3 mt-2"></div>
                     </div>
                     <div className="bg-slate-100 w-10 h-10 rounded-full shrink-0"></div>
                   </div>
                   <div className="pt-6 mt-4 border-t border-slate-100 space-y-2">
                     <div className="h-3 bg-slate-100 rounded w-1/4 mb-4"></div>
                     <div className="h-4 bg-slate-100 rounded w-full"></div>
                     <div className="h-4 bg-slate-100 rounded w-5/6"></div>
                   </div>
                 </div>
               </div>
             ))}
           </div>
        ) : (
          /* BUSINESS CARDS */
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {businesses.map((business) => (
              <div 
                key={business._id} 
                onClick={() => handleSelectBusiness(business._id)}
                className="bg-white p-6 rounded-xl shadow-sm border border-slate-100 hover:shadow-lg hover:-translate-y-1 hover:border-blue-200 transition-all duration-300 cursor-pointer group flex flex-col justify-between"
              >
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h3 className="text-xl font-bold text-slate-800 group-hover:text-blue-600 transition-colors">{business.name}</h3>
                      {business.ownerName && (
                        <p className="text-sm text-slate-500 font-medium mt-1">Owner: {business.ownerName}</p>
                      )}
                    </div>
                    <div className="bg-slate-50 p-2 text-slate-400 group-hover:bg-blue-50 group-hover:text-blue-600 rounded-full transition-colors shrink-0">
                       <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7"/></svg>
                    </div>
                  </div>

                  <div className="pt-4 mt-2 border-t border-slate-100">
                    <div className="flex justify-between items-center mb-3">
                      <div className="text-xs font-semibold text-slate-400 uppercase tracking-wider">Yearly Sales Data</div>
                      {/* Optional Backend Enhancement: Total Sales */}
                      {business.totalSales !== undefined && (
                        <div className="text-xs font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded-full">
                          Total: {formatCurrency(business.totalSales)}
                        </div>
                      )}
                    </div>
                    
                    <div className="space-y-1.5">
                      {business.yearlySales && business.yearlySales.length > 0 ? (
                        business.yearlySales.map((sales, idx) => (
                          <div key={idx} className="flex justify-between items-center text-sm">
                            <span className="text-slate-500 font-medium">{sales.financialYear}</span>
                            <span className="font-semibold text-slate-700">{formatCurrency(sales.totalSales)}</span>
                          </div>
                        ))
                      ) : (
                        <span className="text-xs text-slate-400 italic">No sales recorded yet.</span>
                      )}
                    </div>
                  </div>

                </div>
              </div>
            ))}
          </div>
        )}

      </div>
    </div>
  );
};

export default BusinessSelect;
