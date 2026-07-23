/**
 * WhatsApp Helper & Template Engine
 */

export function cleanPhoneForWhatsApp(phone: string): string {
  if (!phone) return '';
  let cleaned = phone.replace(/\D/g, '');
  
  // If starts with 0, remove it
  if (cleaned.startsWith('0')) {
    cleaned = cleaned.substring(1);
  }
  
  // If already starts with 55 and length is 12 or 13
  if (cleaned.startsWith('55') && (cleaned.length === 12 || cleaned.length === 13)) {
    return cleaned;
  }
  
  // Add Brazil country code 55
  return `55${cleaned}`;
}

export function fillWhatsAppTemplate(template: string, vars: Record<string, any>): string {
  if (!template) return '';
  let result = template;
  
  Object.keys(vars).forEach((key) => {
    const val = vars[key] !== undefined && vars[key] !== null ? String(vars[key]) : '';
    const regex = new RegExp(`\\{${key}\\}`, 'g');
    result = result.replace(regex, val);
  });
  
  return result;
}

export function openWhatsAppMessage(phone: string, message: string): boolean {
  const cleanedPhone = cleanPhoneForWhatsApp(phone);
  if (!cleanedPhone || cleanedPhone.length < 10) {
    alert('Número de telefone do responsável inválido ou não informado.');
    return false;
  }
  
  const encodedText = encodeURIComponent(message);
  const url = `https://wa.me/${cleanedPhone}?text=${encodedText}`;
  window.open(url, '_blank', 'noopener,noreferrer');
  return true;
}
