import React from "react";

const AISummaryCards = ({ cards }) => {
  return (
    <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
      {cards.map((card, idx) => (
        <div
          key={idx}
          className="bg-slate-50 border border-slate-100 rounded-lg p-3 text-center"
        >
          <p className="text-2xl font-bold text-slate-800">{card.value}</p>
          <p className="text-[11px] font-semibold text-slate-400 uppercase tracking-wider mt-1">
            {card.label}
          </p>
        </div>
      ))}
    </div>
  );
};

export default AISummaryCards;
