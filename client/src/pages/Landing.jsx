import React from 'react';
import { useNavigate, Navigate } from 'react-router-dom';
import Card from '../components/ui/Card';
import Button from '../components/ui/Button';
import {
  ShoppingCart,
  ReceiptText,
  BadgeDollarSign,
  ArrowDownToLine,
  ArrowUpFromLine,
  TrendingDown,
  ChevronRight,
} from 'lucide-react';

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
    { name: 'Purchase Orders', desc: 'Order goods', icon: ShoppingCart },
    { name: 'Purchase Bills', desc: 'Supplier invoices', icon: ReceiptText },
    { name: 'Sales Invoices', desc: 'Customer billing', icon: BadgeDollarSign },
    { name: 'Bank Receipts', desc: 'Money received', icon: ArrowDownToLine },
    { name: 'Bank Payments', desc: 'Money paid', icon: ArrowUpFromLine },
    { name: 'Expense Tracking', desc: 'Monitor costs', icon: TrendingDown },
  ];

  const flowSteps = [
    { label: 'Purchase' },
    { label: 'Stock' },
    { label: 'Sales' },
    { label: 'Payment' },
    { label: 'Profit Tracking' },
  ];

  return (
    <div className="app-bg flex items-center justify-center p-6 font-sans">
      <div className="max-w-6xl w-full grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
        
        {/* Left Side Content */}
        <div className="space-y-10 animate-fade-in-up">
          <div className="space-y-4">
            <h1 className="heading-1 leading-tight">
              Smart Business <br/>
              <span className="bg-gradient-to-r from-indigo-600 to-purple-600 bg-clip-text text-transparent">Management System</span>
            </h1>
            <p className="text-lg muted max-w-xl">
              Manage purchase, sales, expenses, and bank transactions in one unified, automated place.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
            {features.map((feature, idx) => (
              <Card key={idx} className="p-0">
                <div className="flex items-start gap-4">
                  <div className="bg-indigo-50 p-2.5 rounded-xl shrink-0 ring-1 ring-indigo-100 text-indigo-700">
                    <feature.icon className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-zinc-900 text-sm">{feature.name}</h3>
                    <p className="text-zinc-500 text-xs mt-0.5">{feature.desc}</p>
                  </div>
                </div>
              </Card>
            ))}
          </div>

          {/* Flow Section */}
          <Card title="Business Flow" className="p-0">
            <div className="flex flex-wrap items-center gap-2 md:gap-4 text-sm font-medium text-zinc-600">
              {flowSteps.map((step, idx) => (
                <React.Fragment key={idx}>
                  <span className="bg-zinc-100/80 px-3 py-1.5 rounded-lg text-zinc-700">{step.label}</span>
                  {idx < flowSteps.length - 1 && (
                    <ChevronRight className="h-4 w-4 text-zinc-300" aria-hidden="true" />
                  )}
                </React.Fragment>
              ))}
            </div>
          </Card>
        </div>

        {/* Right Side Content / Call to Action */}
        <div className="flex flex-col items-center lg:items-end justify-center lg:justify-end h-full">
          <div className="relative group">
            <div className="absolute -inset-1 bg-gradient-to-r from-indigo-600 to-purple-600 rounded-full blur opacity-25 group-hover:opacity-60 transition duration-1000 group-hover:duration-200"></div>
            <Button
              onClick={() => navigate('/business-select')}
              variant="primary"
              className="relative px-8 py-4 rounded-full text-lg shadow-xl shadow-indigo-600/25 hover:scale-105 active:scale-95"
            >
              Continue <ChevronRight className="h-5 w-5 opacity-90" aria-hidden="true" />
            </Button>
          </div>
          <p className="mt-4 text-sm text-zinc-500">Secure & Seamless Management</p>
        </div>

      </div>
    </div>
  );
};

export default Landing;
