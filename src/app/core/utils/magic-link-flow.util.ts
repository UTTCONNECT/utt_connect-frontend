export interface MagicLinkFlow {
  email: string;
  returnUrl: string;
  devLink?: string;
  recovery?: boolean;
  displayName?: string;
}

const FLOW_KEY = 'utt-connect.magic-flow';

/**
 * Guarda el estado del flujo de enlace mágico entre la solicitud y la
 * pantalla de confirmación. No contiene credenciales: solo el correo y la
 * URL de retorno.
 */
export function saveMagicLinkFlow(flow: MagicLinkFlow): void {
  if (typeof sessionStorage === 'undefined') {
    return;
  }

  sessionStorage.setItem(FLOW_KEY, JSON.stringify(flow));
}

export function readMagicLinkFlow(): MagicLinkFlow | null {
  if (typeof sessionStorage === 'undefined') {
    return null;
  }

  const raw = sessionStorage.getItem(FLOW_KEY);
  if (!raw) {
    return null;
  }

  try {
    return JSON.parse(raw) as MagicLinkFlow;
  } catch {
    return null;
  }
}

export function clearMagicLinkFlow(): void {
  if (typeof sessionStorage !== 'undefined') {
    sessionStorage.removeItem(FLOW_KEY);
  }
}

export function safeReturnUrl(candidate: string | null | undefined): string {
  if (!candidate || !candidate.startsWith('/') || candidate.startsWith('//')) {
    return '/muro';
  }

  return candidate;
}
