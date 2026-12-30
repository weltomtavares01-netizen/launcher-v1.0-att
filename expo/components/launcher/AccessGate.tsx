import AsyncStorage from "@react-native-async-storage/async-storage";
import { validateOnlineLicense } from "@/lib/license";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AppState, Linking, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const ACCESS_KEY = "nexor/access-v1";
const TRIAL_MS = 60 * 60 * 1000;
type AccessRecord = { premium?: true; trialEndsAt?: number; licenseId?: string };
type GateState = "loading" | "locked" | "trial" | "premium" | "expired";

function licenseMessage(reason?: string, fallback?: string) {
  if (reason === "already_used") return "Este ID já foi ativado em outro aparelho e não pode ser reutilizado.";
  if (reason === "revoked") return "Este ID foi desativado. Entre em contato com o suporte Nexor.";
  if (reason === "invalid") return "ID inválido. Confira o código informado.";
  if (reason === "configuration") return fallback ?? "A validação online ainda não foi configurada nesta versão.";
  if (reason === "network") return fallback ?? "Não foi possível validar online. Verifique a conexão e tente novamente.";
  return fallback ?? "Não foi possível validar este ID. Tente novamente.";
}

export function AccessGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<GateState>("loading");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [remaining, setRemaining] = useState(TRIAL_MS);
  const [busy, setBusy] = useState(false);

  const refresh = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(ACCESS_KEY);
      const record: AccessRecord = raw ? JSON.parse(raw) : {};
      // Preserve the permanent administrator credential and already-issued admin access.
      if (record.premium === true) {
        setStatus("premium");
        return;
      }
      if (record.licenseId) {
        const result = await validateOnlineLicense(record.licenseId);
        if (result.ok) {
          setStatus("premium");
          setMessage("");
        } else {
          setStatus("locked");
          setMessage(licenseMessage(result.reason, result.error));
        }
        return;
      }
      if (typeof record.trialEndsAt === "number") {
        const left = record.trialEndsAt - Date.now();
        setRemaining(Math.max(0, left));
        setStatus(left > 0 ? "trial" : "expired");
      } else {
        setStatus("locked");
      }
    } catch {
      setMessage("Não foi possível verificar o acesso. Verifique a conexão e tente novamente.");
      setStatus("locked");
    }
  }, []);

  useEffect(() => { void refresh(); }, [refresh]);
  useEffect(() => {
    if (status !== "trial") return;
    const timer = setInterval(() => {
      void AsyncStorage.getItem(ACCESS_KEY).then((raw) => {
        const record: AccessRecord = raw ? JSON.parse(raw) : {};
        const left = (record.trialEndsAt ?? 0) - Date.now();
        setRemaining(Math.max(0, left));
        if (left <= 0) setStatus("expired");
      }).catch(() => setStatus("locked"));
    }, 1000);
    return () => clearInterval(timer);
  }, [status]);
  useEffect(() => {
    const sub = AppState.addEventListener("change", (next) => {
      if (next === "active") void refresh();
    });
    return () => sub.remove();
  }, [refresh]);

  const openWifiSettings = async () => {
    try {
      await Linking.sendIntent("android.settings.WIFI_SETTINGS");
    } catch {
      try { await Linking.sendIntent("android.settings.SETTINGS"); } catch { setMessage("Abra as configurações do Android e conecte-se a uma rede Wi-Fi para ativar seu ID."); }
    }
  };

  const unlock = async () => {
    if (busy) return;
    setBusy(true);
    setMessage("");
    const entered = code.trim();
    try {
      if (entered === "35982648") {
        await AsyncStorage.setItem(ACCESS_KEY, JSON.stringify({ premium: true }));
        setStatus("premium");
        setCode("");
        return;
      }
      if (entered === "123456") {
        const raw = await AsyncStorage.getItem(ACCESS_KEY);
        const record: AccessRecord = raw ? JSON.parse(raw) : {};
        if (record.premium === true) {
          setStatus("premium");
        } else if (record.licenseId) {
          const result = await validateOnlineLicense(record.licenseId);
          if (result.ok) setStatus("premium");
          else {
            setStatus("locked");
            setMessage(licenseMessage(result.reason, result.error));
          }
        } else if (typeof record.trialEndsAt === "number") {
          const left = record.trialEndsAt - Date.now();
          setRemaining(Math.max(0, left));
          setStatus(left > 0 ? "trial" : "expired");
          if (left <= 0) setMessage("Seu período de teste já terminou.");
        } else {
          const trialEndsAt = Date.now() + TRIAL_MS;
          await AsyncStorage.setItem(ACCESS_KEY, JSON.stringify({ trialEndsAt }));
          setRemaining(TRIAL_MS);
          setStatus("trial");
        }
        setCode("");
        return;
      }

      const result = await validateOnlineLicense(entered);
      if (!result.ok) {
        setStatus("locked");
        setMessage(licenseMessage(result.reason, result.error));
        return;
      }
      await AsyncStorage.setItem(ACCESS_KEY, JSON.stringify({ licenseId: entered.toUpperCase() }));
      setStatus("premium");
      setCode("");
    } catch {
      setMessage("Não foi possível salvar ou validar o acesso. Tente novamente.");
    } finally {
      setBusy(false);
    }
  };

  // Trial and Premium both show the normal launcher. A paid license is revalidated online on app start/resume.
  if (status === "premium" || status === "trial") return <>{children}</>;
  if (status === "loading") return <View style={styles.screen} />;

  return (
    <View style={styles.screen}>
      <Text style={styles.brand}>NEXOR</Text>
      <Text style={styles.heading}>{status === "expired" ? "Teste encerrado" : "Acesso à Nexor"}</Text>
      <Text style={styles.body}>
        {status === "expired"
          ? "Seu período de teste terminou. Digite seu ID de acesso permanente para continuar."
          : "Digite o código de teste, a senha administrativa ou o ID individual da sua compra."}
      </Text>
      <TextInput
        value={code}
        onChangeText={setCode}
        placeholder="Digite seu código ou ID"
        placeholderTextColor="#777"
        secureTextEntry
        autoCapitalize="characters"
        keyboardType="default"
        maxLength={32}
        editable={!busy}
        style={styles.input}
        onSubmitEditing={() => void unlock()}
      />
      <Pressable style={[styles.button, busy && styles.buttonDisabled]} disabled={busy} onPress={() => void unlock()}>
        <Text style={styles.buttonText}>{busy ? "VALIDANDO..." : "LIBERAR ACESSO"}</Text>
      </Pressable>
      {message ? <Text style={styles.error}>{message}</Text> : null}
      <Text style={styles.footer}>Nexor Launcher · Validação de licença</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#050607", alignItems: "center", justifyContent: "center", padding: 28 },
  brand: { color: "#fff", fontSize: 15, fontWeight: "800", letterSpacing: 7, marginBottom: 22 },
  heading: { color: "#fff", fontSize: 27, fontWeight: "700", textAlign: "center", marginBottom: 12 },
  body: { color: "#aeb4ba", fontSize: 14, textAlign: "center", maxWidth: 420, lineHeight: 21 },
  wifiNotice: { width: "100%", maxWidth: 420, marginTop: 20, padding: 14, borderRadius: 12, borderWidth: 1, borderColor: "#35414b", backgroundColor: "#10161b", alignItems: "center" },\n  wifiTitle: { color: "#fff", fontSize: 14, fontWeight: "700", textAlign: "center" },\n  wifiBody: { color: "#aeb4ba", fontSize: 12, lineHeight: 18, textAlign: "center", marginTop: 5 },\n  wifiButton: { minHeight: 42, paddingHorizontal: 16, marginTop: 10, borderRadius: 8, backgroundColor: "#29343d", justifyContent: "center", alignItems: "center" },\n  wifiButtonText: { color: "#fff", fontSize: 11, fontWeight: "800", letterSpacing: 0.5 },\n  input: { width: "100%", maxWidth: 340, height: 54, marginTop: 24, borderWidth: 1, borderColor: "#343a40", borderRadius: 10, color: "#fff", backgroundColor: "#111519", paddingHorizontal: 16, fontSize: 16, textAlign: "center" },
  button: { width: "100%", maxWidth: 340, height: 52, borderRadius: 10, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginTop: 14 },
  buttonDisabled: { opacity: 0.55 },
  buttonText: { color: "#080a0c", fontSize: 13, fontWeight: "800", letterSpacing: 1 },
  error: { color: "#ff8585", marginTop: 14, textAlign: "center", maxWidth: 360 },
  footer: { color: "#5f686f", fontSize: 11, marginTop: 34, letterSpacing: 1 },
});
