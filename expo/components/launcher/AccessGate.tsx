import AsyncStorage from "@react-native-async-storage/async-storage";
import { useCallback, useEffect, useState } from "react";
import type { ReactNode } from "react";
import { AppState, Pressable, StyleSheet, Text, TextInput, View } from "react-native";

const ACCESS_KEY = "nexor/access-v1";
const TRIAL_MS = 60 * 60 * 1000;
type AccessRecord = { premium?: true; trialEndsAt?: number };
type GateState = "loading" | "locked" | "trial" | "premium" | "expired";

export function AccessGate({ children }: { children: ReactNode }) {
  const [status, setStatus] = useState<GateState>("loading");
  const [code, setCode] = useState("");
  const [message, setMessage] = useState("");
  const [remaining, setRemaining] = useState(TRIAL_MS);

  const refresh = useCallback(async () => {
    try {
      const raw = await AsyncStorage.getItem(ACCESS_KEY);
      const record: AccessRecord = raw ? JSON.parse(raw) : {};
      if (record.premium === true) {
        setStatus("premium");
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
      setMessage("Não foi possível verificar o acesso. Feche e abra o aplicativo novamente.");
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

  const unlock = async () => {
    setMessage("");
    if (code === "3582648") {
      try {
        await AsyncStorage.setItem(ACCESS_KEY, JSON.stringify({ premium: true }));
        setStatus("premium");
        setCode("");
      } catch {
        setMessage("Não foi possível salvar a licença neste aparelho.");
      }
      return;
    }
    if (code === "123456") {
      try {
        const raw = await AsyncStorage.getItem(ACCESS_KEY);
        const record: AccessRecord = raw ? JSON.parse(raw) : {};
        if (record.premium === true) {
          setStatus("premium");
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
      } catch {
        setMessage("Não foi possível iniciar o teste. Verifique o armazenamento do aparelho.");
      }
      return;
    }
    setMessage("Senha incorreta. Confira e tente novamente.");
  };

  if (status === "premium") return <>{children}</>;
  if (status === "loading") return <View style={styles.screen} />;
  const minutes = Math.floor(remaining / 60000);
  const seconds = Math.floor((remaining % 60000) / 1000);

  return (
    <View style={styles.screen}>
      <Text style={styles.brand}>NEXOR</Text>
      <Text style={styles.heading}>{status === "trial" ? "Versão de teste" : status === "expired" ? "Teste encerrado" : "Acesso à Nexor"}</Text>
      {status === "trial" ? (
        <>
          <Text style={styles.body}>Acesso liberado por tempo limitado.</Text>
          <Text style={styles.time}>{String(minutes).padStart(2, "0")}:{String(seconds).padStart(2, "0")}</Text>
          <Text style={styles.body}>Tempo restante</Text>
        </>
      ) : (
        <>
          <Text style={styles.body}>{status === "expired" ? "Seu período de teste terminou. Para continuar, adquira o acesso Premium." : "Digite sua senha para iniciar o teste ou liberar o acesso Premium."}</Text>
          <TextInput
            value={code}
            onChangeText={setCode}
            placeholder="Digite a senha"
            placeholderTextColor="#777"
            secureTextEntry
            keyboardType="number-pad"
            maxLength={12}
            style={styles.input}
            onSubmitEditing={() => void unlock()}
          />
          <Pressable style={styles.button} onPress={() => void unlock()}>
            <Text style={styles.buttonText}>LIBERAR ACESSO</Text>
          </Pressable>
          {message ? <Text style={styles.error}>{message}</Text> : null}
        </>
      )}
      <Text style={styles.footer}>Nexor Launcher · Acesso local</Text>
    </View>
  );
}

const styles = StyleSheet.create({
  screen: { flex: 1, backgroundColor: "#050607", alignItems: "center", justifyContent: "center", padding: 28 },
  brand: { color: "#fff", fontSize: 15, fontWeight: "800", letterSpacing: 7, marginBottom: 22 },
  heading: { color: "#fff", fontSize: 27, fontWeight: "700", textAlign: "center", marginBottom: 12 },
  body: { color: "#aeb4ba", fontSize: 14, textAlign: "center", maxWidth: 420, lineHeight: 21 },
  time: { color: "#fff", fontSize: 48, fontWeight: "700", fontVariant: ["tabular-nums"], marginTop: 22 },
  input: { width: "100%", maxWidth: 340, height: 54, marginTop: 24, borderWidth: 1, borderColor: "#343a40", borderRadius: 10, color: "#fff", backgroundColor: "#111519", paddingHorizontal: 16, fontSize: 18, textAlign: "center" },
  button: { width: "100%", maxWidth: 340, height: 52, borderRadius: 10, backgroundColor: "#fff", alignItems: "center", justifyContent: "center", marginTop: 14 },
  buttonText: { color: "#080a0c", fontSize: 13, fontWeight: "800", letterSpacing: 1 },
  error: { color: "#ff8585", marginTop: 14, textAlign: "center" },
  footer: { color: "#5f686f", fontSize: 11, marginTop: 34, letterSpacing: 1 },
});
