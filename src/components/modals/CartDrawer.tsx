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
      className="fixed inset-0 z-50 bg-black/70 backdrop-blur-xs flex justify-end animate-in fade-in duration-150"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md bg-[#141B26] h-full shadow-2xl border-l border-[#293A52] flex flex-col justify-between animate-in slide-in-from-right duration-200 text-[#F4F7FC]"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div className="p-4 border-b border-[#293A52] flex items-center justify-between bg-[#141B26] shrink-0">
          <div className="flex items-center gap-2.5">
            <div className="p-2 rounded-[10px] bg-[#172235] text-[#3294FF] border border-[#293A52]">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <div>
              <h3 className="text-sm font-bold text-[#F4F7FC]">Course Marketplace Cart</h3>
              <p className="text-[11px] text-[#A6B1C2]">
                {cartItems.length} {cartItems.length === 1 ? 'programme' : 'programmes'} selected
              </p>
            </div>
          </div>
          <button
            onClick={onClose}
            className="p-1.5 rounded-lg text-[#778397] hover:text-[#F4F7FC] hover:bg-[#172235] transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-y-auto p-4 space-y-4 bg-[#141B26]">
          {checkoutComplete ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3">
              <div className="w-14 h-14 rounded-full bg-[#12282B] text-[#00C4D0] flex items-center justify-center border border-[#008C95]/40 animate-bounce">
                <CheckCircle2 className="w-8 h-8" />
              </div>
              <h4 className="text-base font-bold text-[#F4F7FC]">Enrollment Confirmed!</h4>
              <p className="text-xs text-[#A6B1C2] max-w-xs leading-relaxed">
                Your payment was successful. All lecture materials, live links, and mentorship slots have been added to <strong>My Courses</strong>.
              </p>
            </div>
          ) : cartItems.length === 0 ? (
            <div className="h-full flex flex-col items-center justify-center text-center p-6 space-y-3 text-[#778397]">
              <div className="w-12 h-12 rounded-full bg-[#172235] text-[#778397] flex items-center justify-center border border-[#293A52]">
                <ShoppingBag className="w-6 h-6" />
              </div>
              <h4 className="text-sm font-semibold text-[#F4F7FC]">Your cart is empty</h4>
              <p className="text-xs max-w-xs text-[#A6B1C2]">
                Explore the UPSC course catalogue to enroll in foundation batches, optional subjects, and mentorship programmes.
              </p>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('notutorr-courses');
                }}
                className="mt-2 px-4 py-2 text-xs font-semibold text-white bg-[#1677F8] hover:bg-[#3294FF] rounded-[10px] transition-colors"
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
                    className="p-3.5 rounded-[12px] border border-[#293A52] bg-[#172235] hover:border-[#3294FF] transition-colors flex items-start justify-between gap-3 shadow-xs"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] font-bold text-[#3294FF] bg-[#141B26] px-2 py-0.5 rounded border border-[#293A52]">
                          {item.category}
                        </span>
                      </div>
                      <h5 className="text-xs font-bold text-[#F4F7FC] mt-1.5 leading-snug line-clamp-2">
                        {item.title}
                      </h5>
                      <p className="text-[11px] text-[#A6B1C2] mt-0.5">
                        Faculty: {item.instructor}
                      </p>
                      <div className="mt-2 flex items-baseline gap-2">
                        <span className="text-sm font-bold text-[#F4F7FC]">
                          ₹{item.price.toLocaleString('en-IN')}
                        </span>
                        {item.originalPrice > item.price && (
                          <span className="text-xs text-[#778397] line-through">
                            ₹{item.originalPrice.toLocaleString('en-IN')}
                          </span>
                        )}
                      </div>
                    </div>
                    <button
                      onClick={() => onRemoveItem(item.id)}
                      className="p-1.5 text-[#778397] hover:text-red-400 rounded-lg hover:bg-[#141B26] transition-colors"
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
                    <Tag className="w-3.5 h-3.5 text-[#778397] absolute left-3 top-1/2 -translate-y-1/2" />
                    <input
                      type="text"
                      placeholder="Promo code (try UPSC2027)"
                      value={couponCode}
                      onChange={(e) => setCouponCode(e.target.value)}
                      className="w-full pl-8 pr-3 py-2 text-xs rounded-[10px] border border-[#293A52] bg-[#172235] text-[#F4F7FC] placeholder:text-[#778397] focus:outline-none focus:border-[#1677F8]"
                    />
                  </div>
                  <button
                    type="submit"
                    className="px-3 py-2 text-xs font-semibold rounded-[10px] bg-[#172235] text-[#F4F7FC] border border-[#293A52] hover:bg-[#1B293D] hover:border-[#3294FF] transition-colors"
                  >
                    Apply
                  </button>
                </form>
                {couponApplied && (
                  <p className="text-[11px] text-[#00C4D0] font-medium mt-1.5 flex items-center gap-1">
                    <CheckCircle2 className="w-3 h-3" /> 10% UPSC Aspirant Scholarship Applied!
                  </p>
                )}
              </div>

              {/* Order Summary */}
              <div className="p-3.5 rounded-[12px] bg-[#172235] border border-[#293A52] space-y-2 text-xs">
                <div className="flex justify-between text-[#A6B1C2]">
                  <span>List Price Total</span>
                  <span className="line-through">₹{originalSubtotal.toLocaleString('en-IN')}</span>
                </div>
                <div className="flex justify-between text-[#A6B1C2]">
                  <span>Institutional Grant / Direct Discount</span>
                  <span className="text-[#00C4D0] font-medium">
                    -₹{(originalSubtotal - subtotal).toLocaleString('en-IN')}
                  </span>
                </div>
                {couponApplied && (
                  <div className="flex justify-between text-[#00C4D0] font-medium">
                    <span>Scholarship Coupon (UPSC2027)</span>
                    <span>-₹{couponDiscount.toLocaleString('en-IN')}</span>
                  </div>
                )}
                <div className="pt-2 border-t border-[#293A52] flex justify-between text-sm font-bold text-[#F4F7FC]">
                  <span>Total Amount</span>
                  <span>₹{total.toLocaleString('en-IN')}</span>
                </div>
              </div>

              <div className="flex items-center gap-2 text-[11px] text-[#A6B1C2] bg-[#172235] p-2.5 rounded-[10px] border border-[#293A52]">
                <ShieldCheck className="w-4 h-4 text-[#3294FF] shrink-0" />
                <span>Instant batch activation, 24/7 mentor desk access &amp; offline PDF notes included.</span>
              </div>
            </>
          )}
        </div>

        {/* Footer */}
        {cartItems.length > 0 && !checkoutComplete && (
          <div className="p-4 border-t border-[#293A52] bg-[#141B26] space-y-2 shrink-0">
            <button
              onClick={handleCheckout}
              disabled={isProcessing}
              className="w-full py-2.5 px-4 rounded-[10px] text-xs font-semibold text-white bg-[#1677F8] hover:bg-[#3294FF] transition-colors flex items-center justify-center gap-2 shadow-md shadow-blue-500/25 disabled:opacity-50 cursor-pointer"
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
            <div className="flex items-center justify-between text-[11px] text-[#A6B1C2] px-1">
              <button
                onClick={onClearCart}
                className="hover:text-red-400 transition-colors cursor-pointer"
              >
                Clear Cart
              </button>
              <button
                onClick={() => {
                  onClose();
                  onNavigate('notutorr-courses');
                }}
                className="text-[#3294FF] hover:underline cursor-pointer"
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
