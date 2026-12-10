// Central site configuration — values come from frontend/.env (VITE_*),
// with safe defaults so the site still works if a variable is missing.
const env = import.meta.env;

const whatsappNumber = (env.VITE_WHATSAPP_NUMBER || '919922552891').replace(/\D/g, '');
const whatsappMessage =
  env.VITE_WHATSAPP_MESSAGE || "Hi GRA! I'd like to know more about your robotics programs.";

export const SITE = {
  name: env.VITE_SITE_NAME || 'Global Robotics Academy',
  url: env.VITE_SITE_URL || '',
  legalEntity: env.VITE_LEGAL_ENTITY || 'STEMSAGE Techworld LLP',
  email: env.VITE_CONTACT_EMAIL || 'gra.stemsage@gmail.com',
  phone: env.VITE_CONTACT_PHONE || '+919922552891',
  phoneDisplay: env.VITE_CONTACT_PHONE_DISPLAY || '+91 9922552891',
  address: env.VITE_CONTACT_ADDRESS || 'Mumbai, India',
  whatsappNumber,
  whatsappUrl: `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(whatsappMessage)}`,
  social: {
    instagram: env.VITE_INSTAGRAM_URL || '',
    youtube: env.VITE_YOUTUBE_URL || '',
    linkedin: env.VITE_LINKEDIN_URL || '',
    facebook: env.VITE_FACEBOOK_URL || '',
  },
};

export default SITE;

