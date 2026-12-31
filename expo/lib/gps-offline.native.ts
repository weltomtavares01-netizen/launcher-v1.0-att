import { LocationManager, OfflineManager, TransformRequestManager } from "@maplibre/maplibre-react-native";

TransformRequestManager.addHeader({
  id: "nexor-openfreemap-user-agent",
  name: "User-Agent",
  value: "NexorLauncher/1.0",
  match: /tiles\\.openfreemap\\.org/,
});

export const GPS_MAP_STYLE = "https://tiles.openfreemap.org/styles/liberty";

export type OfflineMapSummary = { id: string; state: string; progress: number };

export async function requestGpsPermission(): Promise<boolean> {
  return LocationManager.requestPermissions();
}

export async function downloadCurrentOfflineArea(onProgress: (progress: number, error?: string) => void): Promise<string> {
  const granted = await LocationManager.requestPermissions();
  if (!granted) throw new Error("Permissão de localização não concedida.");
  const position = await LocationManager.getCurrentPosition();
  if (!position?.coords) throw new Error("Não foi possível obter a posição atual do GPS.");

  const latitude = position.coords.latitude;
  const longitude = position.coords.longitude;
  // A compact local area keeps downloads conservative on head units and respects OpenFreeMap's public limits.
  const latDelta = 0.055;
  const lonDelta = Math.min(0.12, latDelta / Math.max(0.25, Math.cos((latitude * Math.PI) / 180)));

  await OfflineManager.setTileCountLimit(3000);
  OfflineManager.setProgressEventThrottle(1000);

  const pack = await OfflineManager.createPack(
    {
      mapStyle: GPS_MAP_STYLE,
      minZoom: 10,
      maxZoom: 14,
      bounds: [longitude - lonDelta, latitude - latDelta, longitude + lonDelta, latitude + latDelta],
      metadata: { name: "Região atual", createdAt: new Date().toISOString() },
    },
    (_offlinePack: unknown, status: unknown) => {
      const current = status as Record<string, unknown>;
      const completed = Number(current.completedResourceCount ?? current.countOfResourcesCompleted ?? 0);
      const required = Number(current.requiredResourceCount ?? current.countOfResourcesExpected ?? 0);
      const explicit = Number(current.percentage ?? current.progress ?? NaN);
      const fraction = Number.isFinite(explicit) ? (explicit > 1 ? explicit / 100 : explicit) : required > 0 ? completed / required : 0;
      onProgress(Math.max(0, Math.min(100, Math.round(fraction * 100))));
    },
    (_offlinePack: unknown, error: unknown) => {
      const message = error instanceof Error ? error.message : String(error);
      onProgress(0, message || "Falha ao baixar o mapa.");
    },
  );
  return pack.id;
}

export async function listOfflineMaps(): Promise<OfflineMapSummary[]> {
  const packs = await OfflineManager.getPacks();
  return Promise.all(packs.map(async (pack) => {
    const status = await pack.status().catch(() => null);
    const current = (status ?? {}) as Record<string, unknown>;
    const completed = Number(current.completedResourceCount ?? current.countOfResourcesCompleted ?? 0);
    const required = Number(current.requiredResourceCount ?? current.countOfResourcesExpected ?? 0);
    const explicit = Number(current.percentage ?? current.progress ?? NaN);
    const fraction = Number.isFinite(explicit) ? (explicit > 1 ? explicit / 100 : explicit) : required > 0 ? completed / required : 0;
    return { id: pack.id, state: String(current.state ?? "salvo"), progress: Math.max(0, Math.min(100, Math.round(fraction * 100))) };
  }));
}

export async function resumeOfflineMaps(): Promise<void> {
  const packs = await OfflineManager.getPacks();
  await Promise.all(packs.map(async (pack) => {
    const status = await pack.status().catch(() => null);
    const state = String((status as Record<string, unknown> | null)?.state ?? "");
    if (state !== "complete") await pack.resume().catch(() => {});
  }));
}

export async function deleteOfflineMap(id: string): Promise<void> {
  await OfflineManager.deletePack(id);
}
