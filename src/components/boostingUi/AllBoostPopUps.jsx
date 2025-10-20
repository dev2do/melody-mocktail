
import React, { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import PostBuy from "./PostBuy";
import BoostSubscrip from "./BoostSubscrip";
import CheckOut from "./CheckOut";

const ModalWrapper = ({ children }) => (
  <motion.div
    initial={{ opacity: 0, scale: 0.95 }}
    animate={{ opacity: 1, scale: 1 }}
    exit={{ opacity: 0, scale: 0.95 }}
    transition={{ duration: 0.3 }}
    className="fixed inset-0 z-50 flex items-center justify-center bg-[#00000076] bg-opacity-40"
  >
    <div className="relative bg-white w-[96%] xl:w-auto max-w-4xl p-4 rounded-xl shadow-xl">
      {children}
    </div>
  </motion.div>
);

export default function AllBoostPopUps() {
  const [step, setStep] = useState(null);

  // Lifted state from BoostSubscrip
  const [boostOption, setBoostOption] = useState("7days");
  const [leadOption, setLeadOption] = useState("24hr");

  const handleClose = () => {
    setStep(null);
    setBoostOption("7days");
    setLeadOption("24hr");
  };

  const goToNext = () => setStep((prev) => prev + 1);
  const goToPrev = () => setStep((prev) => prev - 1);
   console.log("Current selected boostOption:", boostOption);
  console.log("Current selected leadOption:", leadOption);

  return (
    <div className="w-full h-full bg-gray-50 rounded-lg p-6">
      <div className="bg-white rounded-lg shadow-sm p-6 border border-gray-200">
        <h2 className="text-xl font-semibold text-gray-800 mb-4">Boost Your Posts</h2>
        <p className="text-gray-600 mb-6">Increase your visibility and get more responses with our boost options.</p>
        <button
          onClick={() => setStep(1)}
          className="px-6 py-3 bg-[#EE436B] text-white rounded-lg font-medium hover:bg-[#EE436B]/90 transition-colors"
        >
          Get Started
        </button>
      </div>

      <AnimatePresence>
        {step === 1 && (
          <ModalWrapper>
            <PostBuy
              onProceed={goToNext}
              onClose={handleClose}
              boostOption={boostOption}
              setBoostOption={setBoostOption}
            />
          </ModalWrapper>
        )}

        {step === 2 && (
          <ModalWrapper>
            <BoostSubscrip
              selectedBoostOption={boostOption}
              setSelectedBoostOption={setBoostOption}
              selectedLeadOption={leadOption}
              setSelectedLeadOption={setLeadOption}
              onProceed={goToNext}
              onBack={goToPrev}
              onClose={handleClose}
            />
          </ModalWrapper>
        )}

        {step === 3 && (
          <ModalWrapper>
            <CheckOut
              boostOption={boostOption}
              leadOption={leadOption}
              onBack={goToPrev}
              onClose={handleClose}
            />
          </ModalWrapper>
        )}
      </AnimatePresence>
    </div>
  );
}
