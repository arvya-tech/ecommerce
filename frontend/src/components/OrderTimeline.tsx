'use client';

import React from 'react';
import { Order } from '@/lib/types';
import { CheckCircle2, Clock, Truck, PackageCheck, AlertCircle, ShieldCheck } from 'lucide-react';

interface OrderTimelineProps {
  order: Order;
}

const STEPS = [
  { status: 'ORDER_RECEIVED', label: 'Order Placed', icon: Clock },
  { status: 'PAYMENT_VERIFIED', label: 'Payment Done', icon: ShieldCheck },
  { status: 'PROCESSING', label: 'Processing', icon: PackageCheck },
  { status: 'SHIPPED', label: 'Shipped', icon: Truck },
  { status: 'DELIVERED', label: 'Delivered', icon: CheckCircle2 },
];

export default function OrderTimeline({ order }: OrderTimelineProps) {
  const getStepIndex = (currentStatus: string) => {
    switch (currentStatus) {
      case 'ORDER_RECEIVED': return 0;
      case 'PAYMENT_VERIFIED': return 1;
      case 'PROCESSING': return 2;
      case 'SHIPPED': return 3;
      case 'OUT_FOR_DELIVERY': return 3;
      case 'DELIVERED': return 4;
      case 'CANCELLED': return -1;
      default: return 0;
    }
  };

  const activeIndex = getStepIndex(order.order_status);

  return (
    <div className="glass-panel p-6 md:p-8 space-y-8 bg-white border border-slate-200 shadow-sm rounded-xl mb-6">
      {/* Header */}
      <div className="flex flex-wrap items-center justify-between gap-4 pb-6 border-b border-slate-100">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-xs text-slate-500 font-bold uppercase tracking-wider">Order ID</span>
            <span className="font-extrabold text-xl text-slate-900">#{order.order_number}</span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Placed on {new Date(order.created_at).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}
          </p>
        </div>

        <div className="flex items-center gap-3">
          <span className={`badge ${
            order.payment_status === 'PAID' ? 'badge-partner' : 'bg-amber-50 text-amber-700 border border-amber-200'
          }`}>
            Payment: {order.payment_status}
          </span>

          <span className="badge badge-admin">
            Status: {order.order_status.replace(/_/g, ' ')}
          </span>
        </div>
      </div>

      {/* Visual Multi-step Progress Bar */}
      {order.order_status === 'CANCELLED' ? (
        <div className="p-5 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 flex items-center gap-3 text-sm font-medium">
          <AlertCircle className="w-5 h-5 flex-shrink-0" />
          <span>This order was cancelled.</span>
        </div>
      ) : (
        <div className="py-6">
          <div className="relative flex items-center justify-between max-w-3xl mx-auto px-4 sm:px-8">
            {/* Connecting line */}
            <div className="absolute top-1/2 left-8 right-8 h-1 bg-slate-100 -translate-y-1/2 z-0" />
            <div 
              className="absolute top-1/2 left-8 h-1 bg-emerald-500 -translate-y-1/2 z-0 transition-all duration-700 ease-out"
              style={{ width: `calc(${(activeIndex / (STEPS.length - 1)) * 100}%)` }}
            />

            {STEPS.map((step, idx) => {
              const isCompleted = idx <= activeIndex;
              const isCurrent = idx === activeIndex;
              const StepIcon = step.icon;

              return (
                <div key={step.status} className="relative z-10 flex flex-col items-center group">
                  <div className={`w-10 h-10 sm:w-12 sm:h-12 rounded-full flex items-center justify-center transition-all duration-500 ${
                    isCompleted
                      ? 'bg-emerald-600 text-white shadow-md border-4 border-white'
                      : 'bg-slate-100 border-4 border-white text-slate-300'
                  } ${isCurrent ? 'ring-4 ring-emerald-500/20 scale-110' : ''}`}>
                    <StepIcon className="w-5 h-5" />
                  </div>
                  <span className={`text-[9px] sm:text-[10px] font-bold uppercase tracking-wider mt-3 text-center transition-colors absolute -bottom-6 w-32 ${
                    isCompleted ? 'text-emerald-800' : 'text-slate-400'
                  }`}>
                    {step.label}
                  </span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Item Summary */}
      <div className="bg-slate-50 p-6 rounded-xl border border-slate-100 space-y-3 mt-8">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-4 border-b border-slate-200 pb-2">Purchased Items</h4>
        {order.items.map((item) => (
          <div key={item.id} className="flex flex-col sm:flex-row sm:items-center justify-between text-sm py-2">
            <div className="flex-1 items-center flex flex-wrap gap-2">
              <span className="font-semibold text-slate-800">{item.product_title}</span>
              <span className="text-slate-500 text-xs font-medium">x {item.quantity}</span>
              <span className="text-[10px] uppercase font-bold text-emerald-600 bg-emerald-50 border border-emerald-100 px-2 py-0.5 rounded-sm">
                {item.partner_company || 'House Collection'}
              </span>
            </div>
            <span className="font-bold text-slate-900 mt-2 sm:mt-0 font-inter">₹{item.subtotal.toLocaleString('en-IN')}</span>
          </div>
        ))}
        <div className="pt-4 mt-2 border-t border-slate-200 flex justify-between items-center font-lora">
           <span className="font-bold text-slate-600">Total Order Value</span>
           <span className="font-bold text-2xl text-emerald-800">₹{order.total_amount.toLocaleString('en-IN')}</span>
        </div>
      </div>

      {/* Detailed Chronological Audit Log */}
      <div className="pt-4 pb-2">
        <h4 className="text-xs font-bold text-slate-500 uppercase tracking-wider mb-6">Live Tracking History</h4>
        <div className="relative ml-2">
          {order.tracking_logs.map((log, idx) => {
            const isFirst = idx === 0;
            const isLast = idx === order.tracking_logs.length - 1;
            return (
              <div key={log.id} className="relative flex items-start group">
                {/* Connecting Line (stops before last item) */}
                {!isLast && (
                  <div className="absolute left-[5px] top-[14px] bottom-[-16px] w-[2px] bg-slate-200" />
                )}
                
                {/* Status Dot */}
                <div className={`relative z-10 w-3 h-3 mt-1.5 rounded-full ring-4 ring-white shrink-0 ${isFirst ? 'bg-emerald-500' : 'bg-slate-300'}`} />
                
                {/* Content */}
                <div className={`ml-6 flex flex-col sm:flex-row sm:items-start justify-between text-sm w-full ${isLast ? '' : 'pb-8'}`}>
                  <div className="flex-1 pr-4">
                    <span className={`font-bold uppercase tracking-wider text-xs flex items-center gap-2 ${isFirst ? 'text-emerald-700' : 'text-slate-600'}`}>
                      {log.status.replace(/_/g, ' ')}
                      {isFirst && <span className="px-1.5 py-0.5 rounded-sm bg-emerald-100 text-emerald-800 text-[9px] font-bold tracking-widest hidden sm:inline-block">LATEST</span>}
                    </span>
                    <p className="text-slate-500 mt-1.5 font-light text-[13px] leading-relaxed">{log.description}</p>
                  </div>
                  <span className="text-[11px] font-medium text-slate-400 whitespace-nowrap sm:mt-0 mt-2">
                    {new Date(log.timestamp).toLocaleString('en-IN')}
                  </span>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
