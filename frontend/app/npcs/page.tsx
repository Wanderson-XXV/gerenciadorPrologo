"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Users, Filter, X, Heart, Star, Skull, HelpCircle, CheckCircle } from "lucide-react";
import { npcsApi } from "@/lib/api";
import { NPC, NPCFilters, StatusNPC } from "@/lib/types";
import { useToast } from "@/components/providers/toast-provider";
import GlassCard from "@/components/ui/glass-card";
import Tag, { getStatusStyle } from "@/components/ui/tag";
import AnimatedButton from "@/components/ui/animated-button";
import SearchBar from "@/components/ui/search-bar";
import FilterDropdown from "@/components/ui/filter-dropdown";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import NPCModal from "./_components/npc-modal";
import NPCFormModal from "./_components/npc-form-modal";
import Image from "next/image";

const statusOptions = [
  { value: "vivo", label: "Vivo" },
  { value: "morto", label: "Morto" },
  { value: "desconhecido", label: "Desconhecido" },
];

const statusIcons: Record<string, React.ReactNode> = {
  vivo: <Heart className="w-3 h-3" />,
  morto: <Skull className="w-3 h-3" />,
  desconhecido: <HelpCircle className="w-3 h-3" />,
};

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.05 },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export default function NPCsPage() {
  const { showToast } = useToast();
  const [npcs, setNpcs] = useState<NPC[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<NPCFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedNPC, setSelectedNPC] = useState<NPC | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingNPC, setEditingNPC] = useState<NPC | null>(null);

  const loadNPCs = useCallback(async () => {
    try {
      setLoading(true);
      const response = await npcsApi.getAll({
        ...filters,
        search: search || undefined,
      });
      setNpcs(response?.items ?? []);
    } catch (error) {
      // Suppress network errors silently - backend may not be running
      const errorMessage = (error as Error)?.message ?? '';
      if (!errorMessage?.includes?.('Network Error')) {
        showToast?.("Erro ao carregar NPCs", "error");
      }
      setNpcs([]);
    } finally {
      setLoading(false);
    }
  }, [filters, search, showToast]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      loadNPCs?.();
    }, 300);
    return () => clearTimeout(debounce);
  }, [loadNPCs]);

  const handleDelete = async (id: string) => {
    try {
      await npcsApi.delete(id);
      showToast?.("NPC removido com sucesso", "success");
      setSelectedNPC(null);
      loadNPCs?.();
    } catch (error) {
      console.error("Error deleting NPC:", error);
      showToast?.("Erro ao remover NPC", "error");
    }
  };

  const handleEdit = (npc: NPC) => {
    setSelectedNPC(null);
    setEditingNPC(npc);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingNPC(null);
    loadNPCs?.();
  };

  const activeFiltersCount =
    (filters?.status?.length ?? 0) +
    (filters?.conhecido !== undefined ? 1 : 0) +
    (filters?.importante !== undefined ? 1 : 0);

  return (
    <div className="min-h-screen bg-dark py-8">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8"
        >
          <div className="flex items-center justify-between mb-6">
            <div>
              <h1 className="text-3xl sm:text-4xl font-bold font-poppins">
                <span className="gradient-text">NPCs</span>
              </h1>
              <p className="text-gray-400 mt-2">
                Gerencie os personagens não-jogadores da sua campanha
              </p>
            </div>
            <AnimatedButton
              onClick={() => {
                setEditingNPC(null);
                setShowForm(true);
              }}
              icon={<Plus className="w-5 h-5" />}
            >
              Novo NPC
            </AnimatedButton>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Buscar NPCs..."
              />
            </div>
            <AnimatedButton
              variant={showFilters ? "primary" : "secondary"}
              onClick={() => setShowFilters(!showFilters)}
              icon={<Filter className="w-4 h-4" />}
            >
              Filtros
              {activeFiltersCount > 0 && (
                <span className="ml-1 px-2 py-0.5 bg-accent rounded-full text-xs">
                  {activeFiltersCount}
                </span>
              )}
            </AnimatedButton>
          </div>

          {/* Filters Panel */}
          <AnimatePresence>
            {showFilters && (
              <motion.div
                initial={{ opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={{ opacity: 0, height: 0 }}
                className="mt-4 p-4 glass-card rounded-xl"
              >
                <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  <FilterDropdown
                    label="Status"
                    options={statusOptions}
                    selected={filters?.status ?? []}
                    onChange={(selected) =>
                      setFilters({ ...filters, status: selected as StatusNPC[] })
                    }
                  />
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">
                      Conhecido?
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          setFilters({
                            ...filters,
                            conhecido: filters?.conhecido === true ? undefined : true,
                          })
                        }
                        className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                          filters?.conhecido === true
                            ? "bg-accent text-white"
                            : "bg-dark-100 text-gray-300 hover:bg-dark-200"
                        }`}
                      >
                        Sim
                      </button>
                      <button
                        onClick={() =>
                          setFilters({
                            ...filters,
                            conhecido: filters?.conhecido === false ? undefined : false,
                          })
                        }
                        className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                          filters?.conhecido === false
                            ? "bg-accent text-white"
                            : "bg-dark-100 text-gray-300 hover:bg-dark-200"
                        }`}
                      >
                        Não
                      </button>
                    </div>
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">
                      Importante?
                    </label>
                    <div className="flex gap-2">
                      <button
                        onClick={() =>
                          setFilters({
                            ...filters,
                            importante: filters?.importante === true ? undefined : true,
                          })
                        }
                        className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                          filters?.importante === true
                            ? "bg-accent text-white"
                            : "bg-dark-100 text-gray-300 hover:bg-dark-200"
                        }`}
                      >
                        Sim
                      </button>
                      <button
                        onClick={() =>
                          setFilters({
                            ...filters,
                            importante: filters?.importante === false ? undefined : false,
                          })
                        }
                        className={`flex-1 px-3 py-2 rounded-lg text-sm transition-colors ${
                          filters?.importante === false
                            ? "bg-accent text-white"
                            : "bg-dark-100 text-gray-300 hover:bg-dark-200"
                        }`}
                      >
                        Não
                      </button>
                    </div>
                  </div>
                </div>
                {activeFiltersCount > 0 && (
                  <button
                    onClick={() => setFilters({})}
                    className="mt-4 text-sm text-gray-400 hover:text-white flex items-center gap-1"
                  >
                    <X className="w-4 h-4" />
                    Limpar filtros
                  </button>
                )}
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>

        {/* Content */}
        {loading ? (
          <FullPageLoader text="Carregando NPCs..." />
        ) : npcs?.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Users className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              Nenhum NPC encontrado
            </h3>
            <p className="text-gray-500 mb-6">
              {search || activeFiltersCount > 0
                ? "Tente ajustar seus filtros ou busca"
                : "Comece adicionando seu primeiro NPC"}
            </p>
            <AnimatedButton
              onClick={() => {
                setEditingNPC(null);
                setShowForm(true);
              }}
              icon={<Plus className="w-5 h-5" />}
            >
              Criar NPC
            </AnimatedButton>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {npcs?.map?.((npc) => (
              <motion.div key={npc?.id} variants={cardVariants}>
                <GlassCard onClick={() => setSelectedNPC(npc)}>
                  {/* Image */}
                  {npc?.imagens?.[0] && (
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={npc?.imagens?.[0] ?? ''}
                        alt={npc?.nome ?? ''}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/50 to-transparent" />
                    </div>
                  )}

                  <div className="p-5">
                    {/* Title and Status */}
                    <div className="flex items-start justify-between mb-2">
                      <h3 className="text-lg font-bold text-white font-poppins line-clamp-1 group-hover:text-accent transition-colors">
                        {npc?.nome}
                      </h3>
                      {npc?.status && (
                        <span
                          className={`flex items-center gap-1 px-2 py-1 text-xs font-space rounded-full border ${
                            getStatusStyle(npc?.status ?? '')
                          }`}
                        >
                          {statusIcons?.[npc?.status ?? '']}
                          {statusOptions?.find?.((o) => o?.value === npc?.status)?.label ?? npc?.status}
                        </span>
                      )}
                    </div>

                    {/* Papel */}
                    {npc?.papel && (
                      <p className="text-accent-light text-sm mb-2">{npc?.papel}</p>
                    )}

                    {/* Badges */}
                    <div className="flex gap-2 mb-3">
                      {npc?.conhecido && (
                        <span className="flex items-center gap-1 px-2 py-1 bg-blue-500/10 text-blue-400 text-xs rounded-full border border-blue-500/20">
                          <CheckCircle className="w-3 h-3" />
                          Conhecido
                        </span>
                      )}
                      {npc?.importante && (
                        <span className="flex items-center gap-1 px-2 py-1 bg-amber-500/10 text-amber-400 text-xs rounded-full border border-amber-500/20">
                          <Star className="w-3 h-3" />
                          Importante
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    {npc?.descricao_curta && (
                      <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                        {npc?.descricao_curta}
                      </p>
                    )}

                    {/* Tags */}
                    {(npc?.tags?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {npc?.tags?.slice?.(0, 3)?.map?.((tag) => (
                          <Tag key={tag}>{tag}</Tag>
                        )) ?? null}
                        {(npc?.tags?.length ?? 0) > 3 && (
                          <span className="text-xs text-gray-500">
                            +{(npc?.tags?.length ?? 0) - 3}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                </GlassCard>
              </motion.div>
            )) ?? null}
          </motion.div>
        )}
      </div>

      {/* Detail Modal */}
      <NPCModal
        npc={selectedNPC}
        isOpen={!!selectedNPC}
        onClose={() => setSelectedNPC(null)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Form Modal */}
      <NPCFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingNPC(null);
        }}
        npc={editingNPC}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
}
