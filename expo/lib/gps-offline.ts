export type OfflineMapSummary = { id: string; state: string; progress: number };

export async function requestGpsPermission(): Promise<boolean> {
  return false;
}

export async function downloadCurrentOfflineArea(_onProgress: (progress: number, error?: string) => void): Promise<string> {
  throw new Error("O gerenciamento de mapas offline está disponível somente na versão Android instalada.");
}

export async function listOfflineMaps(): Promise<OfflineMapSummary[]> {
  return [];
}

export async function resumeOfflineMaps(): Promise<void> {
  return;
}

export async function deleteOfflineMap(_id: string): Promise<void> {
  throw new Error("O gerenciamento de mapas offline está disponível somente na versão Android instalada.");
}
