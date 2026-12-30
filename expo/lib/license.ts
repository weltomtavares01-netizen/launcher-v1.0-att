import AsyncStorage from "@react-native-async-storage/async-storage";

const INSTALLATION_KEY = "nexor/installation-id-v1";
const LICENSE_ENDPOINT = "https://ycextgdtqwafdzmbthci.supabase.co/functions/v1/launcher-license";

type LicenseResponse = { ok?: boolean; reason?: string; error?: string };

function publicApiKey(): string {
  return typeof process !== "undefined"
    ? (process.env.EXPO_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "")
    : "";
}

async function installationId(): Promise<string> {
  const saved = await AsyncStorage.getItem(INSTALLATION_KEY);
  if (saved && saved.length >= 24) return saved;
  const random = Array.from({ length: 8 }, () => Math.random().toString(36).slice(2)).join("");
  const created = `nexor-${Date.now().toString(36)}-${random}`;
  await AsyncStorage.setItem(INSTALLATION_KEY, created);
  return created;
}

export async function validateOnlineLicense(licenseId: string): Promise<LicenseResponse> {
  const key = publicApiKey();
  if (!key) return { ok: false, reason: "configuration", error: "A validação online ainda não foi configurada nesta versão." };
  const installId = await installationId();
  const response = await fetch(LICENSE_ENDPOINT, {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      apikey: key,
      Authorization: `Bearer ${key}`,
    },
    body: JSON.stringify({
      action: "activate",
      license_id: licenseId.trim().toUpperCase(),
      installation_id: installId,
    }),
  });
  const payload = await response.json().catch(() => ({})) as LicenseResponse;
  if (!response.ok && response.status !== 400) {
    return { ok: false, reason: "network", error: payload.error ?? "Não foi possível validar agora. Verifique a internet e tente novamente." };
  }
  return payload;
}
