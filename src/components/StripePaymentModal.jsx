// 'use client';
// import React, { useState } from 'react';
// import { useStripe, useElements, CardElement } from '@stripe/react-stripe-js';
// import { Button } from '@/components/ui/button';
// import { Card } from '@/components/ui/card';
// import {
//   X,
//   ArrowLeft,
//   CreditCard,
//   Shield,
//   CheckCircle2,
//   AlertCircle,
// } from 'lucide-react';

// import useUserStore from '@/store/userUserProfileStore'; // ✅ Import user store

// export default function StripePaymentModal({
//   amount,
//   planName,
//   planId,
//   onClose,
//   onBack,
// }) {
//   const stripe = useStripe();
//   const elements = useElements();

//   const { user } = useUserStore(); // ✅ Get user from store
//   const userId = user?.user_id; // Adjust according to your user schema

//   const [error, setError] = useState(null);
//   const [loading, setLoading] = useState(false);
//   const [success, setSuccess] = useState(false);
//   const [kycStep, setKycStep] = useState(false);

//   const [fileNumber, setFileNumber] = useState('');
//   const [dateOfBirth, setDateOfBirth] = useState('');
//   const [kycError, setKycError] = useState(null);
//   const [kycLoading, setKycLoading] = useState(false);

//   const [paymentIntentId, setPaymentIntentId] = useState(null);

//   if (!stripe || !elements) {
//     return (
//       <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//         <div className="bg-payment-card rounded-3xl p-8 shadow-xl-custom border border-payment-border">
//           <div className="flex items-center justify-center">
//             <div className="w-8 h-8 border-4 border-payment/20 border-t-payment rounded-full animate-spin" />
//             <span className="ml-3 text-foreground">Loading Stripe...</span>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   const handlePayment = async () => {
//     setLoading(true);
//     setError(null);

//     try {
//       const res = await fetch(
//         'https://dev-be.melodymocktail.com/api/v1/payment/create-payment-intent',
//         {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({ amount, currency: 'usd' }),
//         }
//       );

//       if (!res.ok) throw new Error('Failed to create payment intent');

//       const { client_secret, paymentIntentId } = await res.json();

//       setPaymentIntentId(paymentIntentId); // ✅ Save it for KYC later

//       const result = await stripe.confirmCardPayment(client_secret, {
//         payment_method: { card: elements.getElement(CardElement) },
//       });

//       if (result.error) {
//         setError(result.error.message || 'Payment failed');
//       } else if (result.paymentIntent.status === 'succeeded') {
//         setSuccess(true);
//         setTimeout(() => setKycStep(true), 500); // ✅ Proceed to KYC
//       }
//     } catch (err) {
//       setError('Payment failed. Please try again.');
//     } finally {
//       setLoading(false);
//     }
//   };

//   const handleKycSubmit = async () => {
//     if (!userId || !paymentIntentId) {
//       setKycError('Missing user ID or payment intent. Please try again.');
//       return;
//     }

//     setKycLoading(true);
//     setKycError(null);

//     try {
//       const res = await fetch(
//         `https://dev-be.melodymocktail.com/api/v1/kyc/passport/verify/${userId}`,
//         {
//           method: 'POST',
//           headers: { 'Content-Type': 'application/json' },
//           body: JSON.stringify({
//             fileNumber,
//             dateOfBirth,
//             plan_id: planId,
//             currency: 'usd',
//             paymentIntentId,
//             payment_method: 'card', // ✅ Assuming method is card for Stripe
//           }),
//         }
//       );

//       if (!res.ok) {
//         const errorData = await res.json();
//         throw new Error(errorData.message || 'KYC verification failed');
//       }

//       onClose(); // ✅ Close modal on success
//     } catch (err) {
//       setKycError(err.message || 'Verification failed. Try again.');
//     } finally {
//       setKycLoading(false);
//     }
//   };

//   // Payment Success View
//   if (success && !kycStep) {
//     return (
//       <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//         <div className="bg-[#ffffff] rounded-3xl w-full max-w-md shadow-xl-custom border border-payment-border animate-in fade-in-0 zoom-in-95 duration-300 overflow-hidden">
//           <div className="bg-gradient-success p-8 text-center">
//             <div className="w-16 h-16 mx-auto mb-4 bg-payment-success-foreground rounded-full flex items-center justify-center">
//               <CheckCircle2 className="w-8 h-8 text-payment-success" />
//             </div>
//             <h2 className="text-2xl font-bold text-payment-success-foreground mb-2">
//               Payment Successful!
//             </h2>
//             <p className="text-payment-success-foreground/80">
//               Your {planName} has been activated
//             </p>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   // KYC Form View
//   if (kycStep) {
//     return (
//       <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//         <div className="bg-[#ffffff] rounded-3xl w-full max-w-md shadow-xl-custom border border-payment-border animate-in fade-in-0 zoom-in-95 duration-300 overflow-hidden">
//           <div className="bg-gradient-payment p-6 border-b border-payment-border/20">
//             <div className="flex items-center justify-between">
//               <h2 className="text-xl font-bold text-payment-foreground">KYC Verification</h2>
//               <Button
//                 variant="ghost"
//                 size="icon"
//                 onClick={onClose}
//                 className="h-10 w-10 rounded-xl hover:bg-white/20 text-payment-foreground"
//               >
//                 <X className="h-5 w-5" />
//               </Button>
//             </div>
//           </div>
//           <div className="p-8 space-y-6">
//             <div>
//               <label className="block font-medium text-foreground">File Number</label>
//               <input
//                 type="text"
//                 value={fileNumber}
//                 onChange={(e) => setFileNumber(e.target.value)}
//                 className="mt-1 w-full p-3 border border-payment-border rounded-lg"
//               />
//             </div>
//             <div>
//               <label className="block font-medium text-foreground">Date of Birth</label>
//               <input
//                 type="date"
//                 value={dateOfBirth}
//                 onChange={(e) => setDateOfBirth(e.target.value)}
//                 className="mt-1 w-full p-3 border border-payment-border rounded-lg"
//               />
//             </div>
//             {kycError && (
//               <p className="text-sm text-destructive">{kycError}</p>
//             )}
//             <div className="flex justify-end gap-4 pt-4">
//               <Button
//                 variant="outline"
//                 onClick={onBack}
//                 disabled={kycLoading}
//                 className="px-6 py-3 cursor-pointer border-payment-border hover:bg-payment-card-hover"
//               >
//                 Back
//               </Button>
//               <Button
//                 onClick={handleKycSubmit}
//                 disabled={kycLoading}
//                 className="px-6 py-3 cursor-pointer"
//               >
//                 {kycLoading ? 'Verifying...' : 'Submit KYC'}
//               </Button>
//             </div>
//           </div>
//         </div>
//       </div>
//     );
//   }

//   return (
//     <div className="fixed inset-0 bg-black/60 backdrop-blur-sm z-50 flex items-center justify-center p-4">
//       <div className="bg-[#ffffff] rounded-3xl w-full max-w-lg shadow-xl-custom border border-payment-border animate-in fade-in-0 zoom-in-95 duration-300 overflow-hidden">
//         {/* Header */}
//         <div className="bg-[#ffffff] p-6 border-b border-payment-border/20">
//           <div className="flex items-center justify-between">
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={onBack}
//               className="h-10 w-10 rounded-xl hover:bg-white/20 text-payment-foreground"
//             >
//               <ArrowLeft className="h-5 w-5" />
//             </Button>
//             <h2 className="text-xl font-bold text-payment-foreground">Complete Payment</h2>
//             <Button
//               variant="ghost"
//               size="icon"
//               onClick={onClose}
//               className="h-10 w-10 rounded-xl hover:bg-white/20 text-payment-foreground"
//             >
//               <X className="h-5 w-5" />
//             </Button>
//           </div>
//         </div>

//         {/* Content */}
//         <div className="p-8 space-y-6">
//           {/* Order Summary */}
//           <Card className="p-6 bg-payment-card-hover border-payment-border">
//             <div className="flex items-center justify-between">
//               <div>
//                 <h3 className="font-semibold text-foreground">Verification Plan</h3>
//                 <p className="text-sm text-muted-foreground">One-time configuration setup</p>
//               </div>
//               <div className="text-right">
//                 <p className="text-2xl font-bold text-foreground">${amount}</p>
//                 <p className="text-sm text-muted-foreground">USD</p>
//               </div>
//             </div>
//           </Card>

//           {/* Card Input */}
//           <div className="space-y-4">
//             <div className="flex items-center gap-2 text-foreground">
//               <CreditCard className="w-5 h-5" />
//               <span className="font-medium">Payment Details</span>
//             </div>
//             <Card className="p-6 bg-payment-input border-payment-input-border">
//               <CardElement
//                 options={{
//                   style: {
//                     base: {
//                       fontSize: '16px',
//                       color: 'hsl(var(--foreground))',
//                       fontFamily: 'system-ui, sans-serif',
//                       '::placeholder': {
//                         color: 'hsl(var(--muted-foreground))',
//                       },
//                       iconColor: 'hsl(var(--payment-primary))',
//                     },
//                     invalid: {
//                       color: 'hsl(var(--destructive))',
//                       iconColor: 'hsl(var(--destructive))',
//                     },
//                   },
//                 }}
//               />
//             </Card>
//             {/* Security Notice */}
//             <div className="flex items-start gap-3 p-4 bg-payment-card-hover/50 rounded-xl border border-payment-border/50">
//               <Shield className="w-5 h-5 text-payment mt-0.5" />
//               <div className="text-sm">
//                 <p className="font-medium text-foreground">Secure Payment</p>
//                 <p className="text-muted-foreground">
//                   Your payment information is encrypted and secure
//                 </p>
//               </div>
//             </div>
//           </div>

//           {/* Error */}
//           {error && (
//             <div className="flex items-start gap-3 p-4 bg-destructive/10 border border-destructive/20 rounded-xl">
//               <AlertCircle className="w-5 h-5 text-destructive mt-0.5" />
//               <div>
//                 <p className="font-medium text-destructive">Payment Error</p>
//                 <p className="text-sm text-destructive/80">{error}</p>
//               </div>
//             </div>
//           )}

//           {/* Buttons */}
//           <div className="flex gap-4 pt-4">
//             <Button
//               variant="outline"
//               onClick={onBack}
//               disabled={loading}
//               className="flex-1 py-3 cursor-pointer border-payment-border hover:bg-payment-card-hover"
//             >
//               Back to Plans
//             </Button>
//             <Button
//               onClick={handlePayment}
//               disabled={loading}
//               className="px-8 py-3 text-[#ffffff] cursor-pointer"
//             >
//               {loading ? (
//                 <div className="flex items-center gap-2">
//                   <div className="w-4 h-4 border-2 border-payment-foreground/20 border-t-payment-foreground rounded-full animate-spin" />
//                   Processing...
//                 </div>
//               ) : (
//                 `Pay $${amount}`
//               )}
//             </Button>
//           </div>
//         </div>
//       </div>
//     </div>
//   );
// }
