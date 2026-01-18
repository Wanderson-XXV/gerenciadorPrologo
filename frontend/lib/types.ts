// Types for RPG Frontend

export interface Link {
  titulo: string;
  url: string;
  tipo?: string;
}

// Enums
export type TipoAcao = "interacao_social" | "exploracao" | "arcanismo" | "investigacao";
export type Threshold = "simples" | "media" | "expertise" | "critica";
export type StatusNPC = "vivo" | "morto" | "desconhecido";

// Summary types for relationships
export interface NPCSummary {
  id: string;
  nome: string;
  descricao_curta?: string;
}

export interface LocalSummary {
  id: string;
  nome: string;
  descricao_curta?: string;
}

export interface PistaSummary {
  id: string;
  titulo: string;
  resumo?: string;
}

// Pista
export interface Pista {
  id: string;
  titulo: string;
  tipo_pista?: string;
  tipo_acao?: TipoAcao;
  threshold?: Threshold;
  resumo?: string;
  texto_completo?: string;
  tags?: string[];
  defcon_minimo?: number;
  defcon_maximo?: number;
  gatilho_uso?: string;
  consequencias?: string;
  imagem_url?: string;
  notas_mestre?: string;
  links?: Link[];
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  npcs: NPCSummary[];
  locais: LocalSummary[];
}

export interface PistaCreate {
  titulo: string;
  tipo_pista?: string;
  tipo_acao?: TipoAcao;
  threshold?: Threshold;
  resumo?: string;
  texto_completo?: string;
  tags?: string[];
  defcon_minimo?: number;
  defcon_maximo?: number;
  gatilho_uso?: string;
  consequencias?: string;
  imagem_url?: string;
  notas_mestre?: string;
  links?: Link[];
  npc_ids?: string[];
  local_ids?: string[];
}

export interface PistaUpdate extends Partial<PistaCreate> {}

// NPC
export interface RelacaoNPC {
  id: string;
  npc_destino_id: string;
  npc_destino?: NPCSummary;
  tipo_relacao: string;
  sentimento?: string;
  descricao?: string;
  created_at: string;
  updated_at: string;
}

export interface NPC {
  id: string;
  nome: string;
  papel?: string;
  status?: StatusNPC;
  conhecido?: boolean;
  importante?: boolean;
  idade_aparente?: number;
  descricao_curta?: string;
  aparencia?: string;
  personalidade?: string;
  motivacoes?: string;
  segredos?: string;
  tags?: string[];
  imagens?: string[];
  notas_mestre?: string;
  links?: Link[];
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  pistas: PistaSummary[];
  locais: LocalSummary[];
  relacoes: RelacaoNPC[];
}

export interface NPCCreate {
  nome: string;
  papel?: string;
  status?: StatusNPC;
  conhecido?: boolean;
  importante?: boolean;
  idade_aparente?: number;
  descricao_curta?: string;
  aparencia?: string;
  personalidade?: string;
  motivacoes?: string;
  segredos?: string;
  tags?: string[];
  imagens?: string[];
  notas_mestre?: string;
  links?: Link[];
  pista_ids?: string[];
  local_ids?: string[];
}

export interface NPCUpdate extends Partial<NPCCreate> {}

// Local
export interface Local {
  id: string;
  nome: string;
  tipo_local?: string;
  descricao_curta?: string;
  descricao_detalhada?: string;
  atmosfera?: string;
  ganchos?: string[];
  tags?: string[];
  imagens?: string[];
  notas_mestre?: string;
  links?: Link[];
  created_at: string;
  updated_at: string;
  deleted_at?: string;
  pistas: PistaSummary[];
  npcs: NPCSummary[];
}

export interface LocalCreate {
  nome: string;
  tipo_local?: string;
  descricao_curta?: string;
  descricao_detalhada?: string;
  atmosfera?: string;
  ganchos?: string[];
  tags?: string[];
  imagens?: string[];
  notas_mestre?: string;
  links?: Link[];
  pista_ids?: string[];
  npc_ids?: string[];
}

export interface LocalUpdate extends Partial<LocalCreate> {}

// Paginated Response
export interface PaginatedResponse<T> {
  items: T[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

// Filter types
export interface PistaFilters {
  search?: string;
  tipo_acao?: TipoAcao[];
  threshold?: Threshold[];
  tags?: string[];
}

export interface NPCFilters {
  search?: string;
  status?: StatusNPC[];
  conhecido?: boolean;
  importante?: boolean;
  tags?: string[];
}

export interface LocalFilters {
  search?: string;
  tipo_local?: string[];
  tags?: string[];
}
