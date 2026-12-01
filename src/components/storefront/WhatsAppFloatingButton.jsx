import React, { useState } from "react";
import { MessageCircle, Send, X } from "lucide-react";
import { getWhatsAppUrl } from "../../utils/formatters.js";

export function WhatsAppFloatingButton({ storeConfig }) {
  const [popupOpen, setPopupOpen] = useState(false);
  const [quickMsg, setQuickMsg] = useState("");

  const storeName = storeConfig?.storeName || "IstyCakes";
  const initials = storeName
    .split(/\s+/)
    .map((w) => w[0])
    .join("")
    .slice(0, 2)
    .toUpperCase();

  const handleSend = (customText) => {
    const fallback = (
      storeConfig?.whatsappGreeting ||
      "Hello {storeName}! I would like to inquire about ordering a cake."
    ).replace(/\{storeName\}/g, storeName);
    const text = customText || quickMsg || fallback;
    window.open(
      getWhatsAppUrl(text, storeConfig?.whatsappNumber),
      "_blank",
      "noopener,noreferrer"
    );
    setPopupOpen(false);
    setQuickMsg("");
  };

  return (
    <div className="fixed bottom-6 right-6 z-40 flex flex-col items-end">
      {popupOpen && (
        <div className="mb-3 w-80 bg-white rounded-2xl shadow-2xl border border-[#ffd9dd] p-4 text-[#2b1613]">
          <div className="flex items-center justify-between pb-2 border-b border-[#ffd9dd]">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-[#944552] text-white flex items-center justify-center font-bold text-xs">
                {initials || "IC"}
              </div>
              <div>
                <h4 className="text-xs font-bold text-[#2b1613]">
                  {storeName} {storeConfig?.storeSuffix || ""}
                </h4>
                <p className="text-[10px] text-emerald-700 font-medium">
                  Baking Studio Chat
                </p>
              </div>
            </div>
            <button
              type="button"
              onClick={() => setPopupOpen(false)}
              className="text-gray-400 hover:text-gray-600 p-1 cursor-pointer">
              <X className="w-4 h-4" />
            </button>
          </div>

          <div className="my-3 p-3 bg-[#fdf2f4] rounded-xl text-xs text-[#534344] leading-relaxed">
            Hi there! Need a cake quote, bespoke design consultation, or urgent
            delivery?
          </div>

          <div className="space-y-1.5 mb-3">
            <button
              type="button"
              onClick={() =>
                handleSend(
                  `Hi ${storeName}! Can I order now, for delivery this weekend?`
                )
              }
              className="w-full text-left text-[11px] p-2 bg-white hover:bg-[#FFF8F7] border border-[#ffd9dd] rounded-lg text-[#944552] transition-colors cursor-pointer">
              Check weekend baking availability
            </button>
            <button
              type="button"
              onClick={() =>
                handleSend(
                  `Hello ${storeName}, I'd like to share a photo for a custom quote.`
                )
              }
              className="w-full text-left text-[11px] p-2 bg-white hover:bg-[#FFF8F7] border border-[#ffd9dd] rounded-lg text-[#944552] transition-colors cursor-pointer">
              Send custom inspiration photo
            </button>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              handleSend();
            }}
            className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Type your message..."
              value={quickMsg}
              onChange={(e) => setQuickMsg(e.target.value)}
              className="flex-1 px-3 py-1.5 text-xs border border-[#ffd9dd] rounded-lg focus:ring-1 focus:ring-[#944552] focus:outline-none"
            />
            <button
              type="submit"
              className="p-2 bg-[#25D366] text-white rounded-lg hover:bg-[#1EBE5D] transition-colors shrink-0 shadow-sm cursor-pointer">
              <Send className="w-3.5 h-3.5" />
            </button>
          </form>
        </div>
      )}

      <button
        type="button"
        onClick={() => setPopupOpen((prev) => !prev)}
        className="group flex items-center gap-2.5 bg-[#25D366] hover:bg-[#1EBE5D] text-white py-3 px-4 sm:px-5 rounded-full shadow-xl hover:shadow-2xl transition-all duration-300 hover:scale-105 cursor-pointer"
        title="Chat with Baker on WhatsApp">
        <MessageCircle className="w-6 h-6 fill-white" />
        <span className="text-xs font-bold hidden sm:inline">
          Chat with Baker
        </span>
      </button>
    </div>
  );
}
