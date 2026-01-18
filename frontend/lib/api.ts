import axios, { AxiosError } from "axios";
import {
  Pista,
  PistaCreate,
  PistaUpdate,
  NPC,
  NPCCreate,
  NPCUpdate,
  Local,
  LocalCreate,
  LocalUpdate,
  PaginatedResponse,
  PistaFilters,
  NPCFilters,
  LocalFilters,
} from "./types";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || "http://localhost:8000/api/v1";

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    "Content-Type": "application/json",
  },
});

// Error handler
const handleError = (error: AxiosError): never => {
  const message =
    (error?.response?.data as { detail?: string })?.detail ??
    error?.message ??
    "Erro desconhecido";
  // Only log non-network errors to avoid console spam when backend is unavailable
  if (error?.code !== "ERR_NETWORK" && error?.message !== "Network Error") {
    console.error("API Error:", message);
  }
  throw new Error(message);
};

// ============ PISTAS ============

export const pistasApi = {
  getAll: async (
    filters?: PistaFilters,
    page: number = 1,
    pageSize: number = 100
  ): Promise<PaginatedResponse<Pista>> => {
    try {
      const params = new URLSearchParams();
      params.append("page", page?.toString?.() ?? '1');
      params.append("page_size", pageSize?.toString?.() ?? '100');
      if (filters?.search) params.append("search", filters?.search ?? '');
      if (filters?.tipo_acao?.length) {
        filters?.tipo_acao?.forEach?.((t) => params.append("tipo_acao", t));
      }
      if (filters?.threshold?.length) {
        filters?.threshold?.forEach?.((t) => params.append("threshold", t));
      }
      if (filters?.tags?.length) {
        filters?.tags?.forEach?.((t) => params.append("tags", t));
      }
      const response = await api.get(`/pistas?${params?.toString?.() ?? ''}`);
      return response?.data ?? { items: [], total: 0, page: 1, page_size: 100, total_pages: 0 };
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  getById: async (id: string): Promise<Pista> => {
    try {
      const response = await api.get(`/pistas/${id}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  create: async (data: PistaCreate): Promise<Pista> => {
    try {
      const response = await api.post("/pistas", data);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  update: async (id: string, data: PistaUpdate): Promise<Pista> => {
    try {
      const response = await api.put(`/pistas/${id}`, data);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      await api.delete(`/pistas/${id}`);
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  addNPC: async (pistaId: string, npcId: string): Promise<Pista> => {
    try {
      const response = await api.post(`/pistas/${pistaId}/npcs/${npcId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  removeNPC: async (pistaId: string, npcId: string): Promise<Pista> => {
    try {
      const response = await api.delete(`/pistas/${pistaId}/npcs/${npcId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  addLocal: async (pistaId: string, localId: string): Promise<Pista> => {
    try {
      const response = await api.post(`/pistas/${pistaId}/locais/${localId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  removeLocal: async (pistaId: string, localId: string): Promise<Pista> => {
    try {
      const response = await api.delete(`/pistas/${pistaId}/locais/${localId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  importMd: async (file: File): Promise<Pista> => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post("/pistas/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  exportMd: async (id: string): Promise<string> => {
    try {
      const response = await api.get(`/pistas/${id}/export`, {
        responseType: "text",
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  exportAllMd: async (): Promise<Blob> => {
    try {
      const response = await api.get("/pistas/export", {
        responseType: "blob",
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },
};

// ============ NPCS ============

export const npcsApi = {
  getAll: async (
    filters?: NPCFilters,
    page: number = 1,
    pageSize: number = 100
  ): Promise<PaginatedResponse<NPC>> => {
    try {
      const params = new URLSearchParams();
      params.append("page", page?.toString?.() ?? '1');
      params.append("page_size", pageSize?.toString?.() ?? '100');
      if (filters?.search) params.append("search", filters?.search ?? '');
      if (filters?.status?.length) {
        filters?.status?.forEach?.((s) => params.append("status", s));
      }
      if (filters?.conhecido !== undefined) {
        params.append("conhecido", filters?.conhecido?.toString?.() ?? '');
      }
      if (filters?.importante !== undefined) {
        params.append("importante", filters?.importante?.toString?.() ?? '');
      }
      if (filters?.tags?.length) {
        filters?.tags?.forEach?.((t) => params.append("tags", t));
      }
      const response = await api.get(`/npcs?${params?.toString?.() ?? ''}`);
      return response?.data ?? { items: [], total: 0, page: 1, page_size: 100, total_pages: 0 };
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  getById: async (id: string): Promise<NPC> => {
    try {
      const response = await api.get(`/npcs/${id}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  create: async (data: NPCCreate): Promise<NPC> => {
    try {
      const response = await api.post("/npcs", data);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  update: async (id: string, data: NPCUpdate): Promise<NPC> => {
    try {
      const response = await api.put(`/npcs/${id}`, data);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      await api.delete(`/npcs/${id}`);
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  addPista: async (npcId: string, pistaId: string): Promise<NPC> => {
    try {
      const response = await api.post(`/npcs/${npcId}/pistas/${pistaId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  removePista: async (npcId: string, pistaId: string): Promise<NPC> => {
    try {
      const response = await api.delete(`/npcs/${npcId}/pistas/${pistaId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  addLocal: async (npcId: string, localId: string): Promise<NPC> => {
    try {
      const response = await api.post(`/npcs/${npcId}/locais/${localId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  removeLocal: async (npcId: string, localId: string): Promise<NPC> => {
    try {
      const response = await api.delete(`/npcs/${npcId}/locais/${localId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  addRelacao: async (
    npcId: string,
    npcDestinoId: string,
    tipoRelacao: string,
    sentimento?: string,
    descricao?: string
  ): Promise<NPC> => {
    try {
      const response = await api.post(`/npcs/${npcId}/relacoes`, {
        npc_destino_id: npcDestinoId,
        tipo_relacao: tipoRelacao,
        sentimento,
        descricao,
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  removeRelacao: async (npcId: string, relacaoId: string): Promise<void> => {
    try {
      await api.delete(`/npcs/${npcId}/relacoes/${relacaoId}`);
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  importMd: async (file: File): Promise<NPC> => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post("/npcs/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  exportMd: async (id: string): Promise<string> => {
    try {
      const response = await api.get(`/npcs/${id}/export`, {
        responseType: "text",
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  exportAllMd: async (): Promise<Blob> => {
    try {
      const response = await api.get("/npcs/export", {
        responseType: "blob",
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },
};

// ============ LOCAIS ============

export const locaisApi = {
  getAll: async (
    filters?: LocalFilters,
    page: number = 1,
    pageSize: number = 100
  ): Promise<PaginatedResponse<Local>> => {
    try {
      const params = new URLSearchParams();
      params.append("page", page?.toString?.() ?? '1');
      params.append("page_size", pageSize?.toString?.() ?? '100');
      if (filters?.search) params.append("search", filters?.search ?? '');
      if (filters?.tipo_local?.length) {
        filters?.tipo_local?.forEach?.((t) => params.append("tipo_local", t));
      }
      if (filters?.tags?.length) {
        filters?.tags?.forEach?.((t) => params.append("tags", t));
      }
      const response = await api.get(`/locais?${params?.toString?.() ?? ''}`);
      return response?.data ?? { items: [], total: 0, page: 1, page_size: 100, total_pages: 0 };
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  getById: async (id: string): Promise<Local> => {
    try {
      const response = await api.get(`/locais/${id}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  create: async (data: LocalCreate): Promise<Local> => {
    try {
      const response = await api.post("/locais", data);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  update: async (id: string, data: LocalUpdate): Promise<Local> => {
    try {
      const response = await api.put(`/locais/${id}`, data);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  delete: async (id: string): Promise<void> => {
    try {
      await api.delete(`/locais/${id}`);
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  addPista: async (localId: string, pistaId: string): Promise<Local> => {
    try {
      const response = await api.post(`/locais/${localId}/pistas/${pistaId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  removePista: async (localId: string, pistaId: string): Promise<Local> => {
    try {
      const response = await api.delete(`/locais/${localId}/pistas/${pistaId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  addNPC: async (localId: string, npcId: string): Promise<Local> => {
    try {
      const response = await api.post(`/locais/${localId}/npcs/${npcId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  removeNPC: async (localId: string, npcId: string): Promise<Local> => {
    try {
      const response = await api.delete(`/locais/${localId}/npcs/${npcId}`);
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  importMd: async (file: File): Promise<Local> => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post("/locais/import", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  exportMd: async (id: string): Promise<string> => {
    try {
      const response = await api.get(`/locais/${id}/export`, {
        responseType: "text",
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },

  exportAllMd: async (): Promise<Blob> => {
    try {
      const response = await api.get("/locais/export", {
        responseType: "blob",
      });
      return response?.data;
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },
};

// ============ UPLOAD ============

export const uploadApi = {
  uploadImage: async (file: File): Promise<string> => {
    try {
      const formData = new FormData();
      formData.append("file", file);
      const response = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      return response?.data?.url ?? '';
    } catch (error) {
      return handleError(error as AxiosError);
    }
  },
};

// Export all APIs
export default {
  pistas: pistasApi,
  npcs: npcsApi,
  locais: locaisApi,
  upload: uploadApi,
};
