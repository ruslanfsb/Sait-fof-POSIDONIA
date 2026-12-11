/**
 * Shared between the build-time renderer and the browser script so the
 * contact form always describes honestly what will happen on submit.
 */
export type ContactMode = 'supabase' | 'endpoint' | 'mailto' | 'disabled';

export interface ContactConfig {
  supabaseUrl: string;
  supabaseKey: string;
  endpoint: string;
  email: string;
}

export function contactMode(c: ContactConfig): ContactMode {
  if (c.supabaseUrl.trim() && c.supabaseKey.trim()) return 'supabase';
  if (c.endpoint.trim()) return 'endpoint';
  if (c.email.trim()) return 'mailto';
  return 'disabled';
}

export const CONTACT_COPY: Record<ContactMode, { button: string; note: string }> = {
  supabase: {
    button: 'Send message',
    note: 'Your message goes straight to the POSIDONIA team and is stored in the EU. See our Privacy Policy.',
  },
  endpoint: {
    button: 'Send message',
    note: 'Your message is delivered directly to the POSIDONIA team.',
  },
  mailto: {
    button: 'Compose email',
    note: 'This opens your email app with your message ready to review. Nothing is sent until you press send there.',
  },
  disabled: {
    button: 'Send message',
    note: 'Our enquiry inbox is being set up. The form will be activated as soon as our contact channel is published.',
  },
};

export const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

/** Public runtime configuration embedded in the page as JSON (#site-config). */
export interface SiteConfig {
  supabaseUrl: string;
  supabaseKey: string;
  analytics: boolean;
  endpoint: string;
  email: string;
  timeZone: string;
}

export function readSiteConfig(doc: Document = document): SiteConfig {
  const fallback: SiteConfig = {
    supabaseUrl: '',
    supabaseKey: '',
    analytics: false,
    endpoint: '',
    email: '',
    timeZone: 'Asia/Nicosia',
  };
  const el = doc.getElementById('site-config');
  if (!el?.textContent) return fallback;
  try {
    return { ...fallback, ...(JSON.parse(el.textContent) as Partial<SiteConfig>) };
  } catch {
    return fallback;
  }
}
