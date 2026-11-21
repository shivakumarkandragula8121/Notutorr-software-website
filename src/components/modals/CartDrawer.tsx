import React, { useState } from 'react';
import {
  X,
  Trash2,
  Tag,
  ShieldCheck,
  ArrowRight,
  BookOpen,
  CheckCircle2,
  ShoppingBag,
} from 'lucide-react';
import { CartItem, NavigationModuleId } from '../../types';

interface CartDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  cartItems: CartItem[];
  onRemoveItem: (id: string) => void;
  onClearCart: () => void;
  onCheckoutSuccess: (courseIds: string[]) => void;
  onNavigate: (module: NavigationModuleId) => void;
}

export const CartDrawer: React.FC<CartDrawerProps> = ({
  isOpen,
  onClose,
  cartItems,
  onRemoveItem,
  onClearCart,
  onCheckoutSuccess,
  onNavigate,
}) => {
  const [couponCode, setCouponCode] = useState('');
  const [couponApplied, setCouponApplied] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [checkoutComplete, setCheckoutComplete] = useState(false);

  if (!isOpen) return null;

  const subtotal = cartItems.reduce((acc, item) => acc + item.price, 0);
  const originalSubtotal = cartItems.reduce((acc, item) => acc + item.originalPrice, 0);
  const couponDiscount = couponApplied ? Math.round(subtotal * 0.1) : 0;
  const total = Math.max(0, subtotal - couponDiscount);

  const handleApplyCoupon = (e: React.FormEvent) => {
    e.preventDefault();
    if (couponCode.trim().toUpperCase() === 'UPSC2027' || couponCode.trim().toUpperCase() === 'NOTUTORR') {
      setCouponApplied(true);
    }
  };

  const handleCheckout = () => {
    setIsProcessing(true);
    setTimeout(() => {
      setIsProcessing(false);
      setCheckoutComplete(true);
      const courseIds = cartItems.map((c) => c.courseId);
      onCheckoutSuccess(courseIds);
      setTimeout(() => {
        setCheckoutComplete(false);
        onClearCart();
        onClose();
        onNavigate('notutorr-courses');
      }, 1600);
    }, 1000);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-black/30 backdrop-blur-2xs flex justify-end animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-white h-full shadow-2xl border-l border-[#E8EAF0] flex flex-col justify-between animate-in slide-in-from-right duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#E8EAF0] flex items-center justify-between bg-white shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-lg bg-blue-50 text-[#2563EB] border border-blue-100">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#202124]">Course Marketplace Cart</h3>
              <p className="text-[11px] text-[#747B86]">
                {cartItems.length} {cartItems.length === 1 ? 'programme' : 'programmes'} selected
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#747B86] hover:text-[#202124] hover:bg-[#F7F8FA] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4">
          {checkoutComplete ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-14 h-14 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center border border-emerald-200 animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-[#202124]">Enrollment Confirmed!</h4>
              <p className="text-xs text-[#747B86] max-w-xs leading-relaxed">
                Your payment was successful. All lecture materials, live links, and mentorship slots have been added to <strong>My Courses</strong>.
              </p>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3 text-[#747B86]">
              <div className="w-12 h-12 rounded-full bg-[#F7F8FA] text-[#A0A6B2] flex items-center justify-center border border-[#E8EAF0]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold text-[#202124]">Your cart is empty</h4>
              <p className="text-xs max-w-xs">
                Explore the UPSC course catalogue to enroll in foundation batches, optional subjects, and mentorship programmes.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('notutorr-courses');
                }}
                className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 rounded-lg transition-colors"
              >
                Browse Course Catalogue
              </button>
            </div>
          ) : (
            <>
              {/* Cart Items List */}
              <div className="space-y-3">
                {cartItems.map((item) => (
                  <div
                    key={item.id}
                    className="p-3.5 rounded-xl border border-[#E8EAF0] bg-white hover:border-blue-200 transition-colors flex items-start justify-between gap-3 shadow-2xs"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-[#2563EB] bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                          {item.category}
                        </span>
                      </div>
                      <h5 className="text-xs font-bold text-[#202124] mt-1.5 leading-snug line-clamp-2">
                        {item.title}
                      </h5>
                      <p className="text-[11px] text-[#747B86] mt-0.5">
                        Faculty: {item.instructor}
                      </p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-sm font-bold text-[#202124]">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="text-xs text-[#A0A6B2] line-through">
                            ₹{item.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1.5 text-[#A0A6B2] hover:text-red-600 rounded-lg hover:bg-red-50 transition-colors"
                      title="Remove course from cart"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>

              {/* Coupon Form */}
              <div className="pt-2">
                <form onSubmit={handleApplyCoupon} className="flex gap-2">
                  <div className="relative flex-1">
                    <Tag className="w-3.5 h-3.5 text-[#747B86] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Promo code (try UPSC2027)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-lg border border-[#E8EAF0] focus:outline-none focus:border-[#2563EB] bg-[#F7F8FA]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-2 text-xs font-semibold rounded-lg bg-[#202124] text-white hover:bg-black transition-colors"
                  >
                    Apply
                  </button>
                </form>
                {couponApplied && (
                  <p className="text-[11px] text-emerald-600 font-medium mt-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> 10% UPSC Aspirant Scholarship Applied!
                  </p>
                )}
              </div>

              {/* Order Summary */}
              <div className="p-3.5 rounded-xl bg-[#F7F8FA] border border-[#E8EAF0] space-y-2 text-xs">
                <div className="flex justify-between text-[#747B86]">
                  <span>List Price Total</span>
                  <span className="line-through">₹{originalSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#747B86]">
                  <span>Institutional Grant / Direct Discount</span>
                  <span className="text-emerald-600 font-medium">
                    -₹{(originalSubtotal - subtotal).toLocaleString('en-IN')}
                  </span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-emerald-700 font-medium">
                    <span>Scholarship Coupon (UPSC2027)</span>
                    <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#E8EAF0] flex justify-between text-sm font-bold text-[#202124]">
                  <span>Total Amount</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#747B86] bg-blue-50/50 p-2.5 rounded-lg border border-blue-100/60">
                <ShieldCheck className="w-4 h-4 text-[#2563EB] shrink-0" />
                <span>Instant batch activation, 24/7 mentor desk access &amp; offline PDF notes included.</span>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && !checkoutComplete && (
          <div className="p-4 border-t border-[#E8EAF0] bg-white space-y-2 shrink-0">
            <button
              onClick={handleCheckout}
              disabled={isProcessing}
              className="w-full py-2.5 px-4 rounded-xl text-xs font-semibold text-white bg-[#2563EB] hover:bg-blue-700 transition-colors flex items-center justify-center gap-2 shadow-xs disabled:opacity-50"
            >
              {isProcessing ? (
                <span>Securing Enrollment...</span>
              ) : (
                <>
                  <span>Enroll &amp; Pay ₹{total.toLocaleString('en-IN')}</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </>
              )}
            </button>
            <div className="flex items-center justify-between text-[11px] text-[#747B86] px-1">
              <button
                onClick={onClearCart}
                className="hover:text-red-600 transition-colors"
              >
                Clear Cart
              </button>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('notutorr-courses');
                }}
                className="text-[#2563EB] hover:underline"
              >
                Add More Programmes
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
};
