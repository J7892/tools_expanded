export interface SandboxStatus {
  cspPresent: boolean;
  connectSrcNone: boolean;
  formActionNone: boolean;
  offlineReady: boolean;
  isProduction: boolean;
  cspContent: string;
}

export async function inspectSandbox(): Promise<SandboxStatus> {
  const meta =
    typeof document !== 'undefined'
      ? document.querySelector<HTMLMetaElement>('meta[http-equiv="Content-Security-Policy"]')
      : null;
  const cspContent = meta?.content ?? '';
  const cspPresent = cspContent.length > 0;
  const connectSrcNone = cspContent.includes("connect-src 'none'");
  const formActionNone = cspContent.includes("form-action 'none'");

  let offlineReady = false;
  if (typeof navigator !== 'undefined' && 'serviceWorker' in navigator) {
    try {
      const reg = await navigator.serviceWorker.getRegistration();
      offlineReady = Boolean(reg?.active);
    } catch {
      offlineReady = false;
    }
  }

  return {
    cspPresent,
    connectSrcNone,
    formActionNone,
    offlineReady,
    isProduction: import.meta.env.PROD,
    cspContent,
  };
}
