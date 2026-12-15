// Public contact configuration only. Never place credentials or server keys here.
window.CYBER_CONTACTS = Object.freeze({
  collegeName: "Инженерный колледж Light Academy",
  consultationWhatsApp: "996500154419"
});

window.CYBER_TRANSLATIONS?.ru && Object.assign(window.CYBER_TRANSLATIONS.ru, {
  sendWhatsApp: "Отправить заявку в WhatsApp",
  consultationContactLabel: "Ответственный за консультации:",
  consultationWhatsApp: "WhatsApp",
  serviceUnavailable: "Сервис заявок временно недоступен. Свяжитесь с колледжем по телефону.",
  errorRateLimit: "Слишком много заявок. Попробуйте позже.",
  errorOrigin: "Заявка отправлена с неподдерживаемого адреса сайта.",
  errorService: "Сервис заявок временно недоступен. Попробуйте позже."
});
window.CYBER_TRANSLATIONS?.en && Object.assign(window.CYBER_TRANSLATIONS.en, {
  sendWhatsApp: "Send inquiry in WhatsApp",
  consultationContactLabel: "Consultation contact:",
  consultationWhatsApp: "WhatsApp",
  serviceUnavailable: "The inquiry service is temporarily unavailable. Please call the college.",
  errorRateLimit: "Too many inquiries. Try again later.",
  errorOrigin: "This site address is not allowed to submit inquiries.",
  errorService: "The inquiry service is temporarily unavailable. Try again later."
});
