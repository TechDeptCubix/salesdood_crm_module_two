import React from 'react';
import { Phone, Mail, MessageCircle } from 'lucide-react';
import ic_phone from "./img/lead_phone.svg"
import ic_whatsapp from "./img/lead_whatsapp.svg"

export const formatWhatsAppNumber = (rawPhone) => {
  if (!rawPhone) return '';
  const digits = String(rawPhone).replace(/\D/g, '');
  if (digits.startsWith('00')) return digits.slice(2);
  if (digits.startsWith('05') && digits.length === 10) return `971${digits.slice(1)}`;
  return digits;
};

const EMAIL_VALID_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

export function QuickContactActions({
  phone,
  email,
  contactName,
  agentName,
  vehicleOrProduct,
  stopPropagation = true
}) {
  const digits = String(phone || '').replace(/\D/g, '');
  const hasValidPhone = digits.length >= 9;
  const cleanEmail = String(email || '').trim();
  const hasValidEmail = EMAIL_VALID_REGEX.test(cleanEmail);

  if (!hasValidPhone && !hasValidEmail) return null;

  const greetingName = contactName ? ` ${contactName.trim()}` : '';
  const senderName = agentName || 'the team';

  const waMessage = `Hello${greetingName}, this is ${senderName}`;
  const emailSubject = `Inquiry Follow-up${vehicleOrProduct ? ` - ${vehicleOrProduct.trim()}` : ''} `;
  const emailBody = `Hello${greetingName},\n\nThank you for connecting with us today. This is ${senderName} `;

  return (
    <div
      className="inline-flex items-center gap-1 shrink-0"
      onClick={(e) => {
        if (stopPropagation) e.stopPropagation();
      }}
    >
      {hasValidPhone && (
        <>
          <a
            href={`tel:${String(phone).trim()}`}
            title="Call contact"
            className="p-1.5 rounded-md bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
          >
            <img src={ic_phone} className="w-5 h-5" />
            {/* <Phone className="w-3.5 h-3.5" /> */}
          </a>
          <a
            href={`https://wa.me/${formatWhatsAppNumber(phone)}?text=${encodeURIComponent(waMessage)}`}
            target="_blank"
            rel="noopener noreferrer"
            title="Send WhatsApp message"
            className="p-1.5 rounded-md bg-emerald-100 hover:bg-emerald-200 text-emerald-800 transition-colors"
          >
            {/* <MessageCircle className="w-3.5 h-3.5" /> */}
            <img src={ic_whatsapp} className="w-5 h-5" />
          </a>
        </>
      )}

      {hasValidEmail && (
        <a
          href={`mailto:${cleanEmail}?subject=${encodeURIComponent(emailSubject)}&body=${encodeURIComponent(emailBody)}`}
          title={`Email ${cleanEmail}`}
          className="p-1.5 rounded-md bg-sky-100 hover:bg-sky-200 text-sky-800 transition-colors"
        >
          <Mail className="w-3.5 h-3.5" />
        </a>
      )}
    </div>
  );
}