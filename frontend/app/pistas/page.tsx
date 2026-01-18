"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, Scroll, Filter, X } from "lucide-react";
import { pistasApi } from "@/lib/api";
import { Pista, PistaFilters, TipoAcao, Threshold } from "@/lib/types";
import { useToast } from "@/components/providers/toast-provider";
import GlassCard from "@/components/ui/glass-card";
import Tag, { getTipoAcaoStyle, getThresholdStyle } from "@/components/ui/tag";
import AnimatedButton from "@/components/ui/animated-button";
import SearchBar from "@/components/ui/search-bar";
import FilterDropdown from "@/components/ui/filter-dropdown";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import PistaModal from "./_components/pista-modal";
import PistaFormModal from "./_components/pista-form-modal";
import Image from "next/image";

const tipoAcaoOptions = [
  { value: "interacao_social", label: "Interação Social" },
  { value: "exploracao", label: "Exploração" },
  { value: "arcanismo", label: "Arcanismo" },
  { value: "investigacao", label: "Investigação" },
];

const thresholdOptions = [
  { value: "simples", label: "Simples" },
  { value: "media", label: "Média" },
  { value: "expertise", label: "Expertise" },
  { value: "critica", label: "Crítica" },
];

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

export default function PistasPage() {
  const { showToast } = useToast();
  const [pistas, setPistas] = useState<Pista[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<PistaFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedPista, setSelectedPista] = useState<Pista | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingPista, setEditingPista] = useState<Pista | null>(null);

  const loadPistas = useCallback(async () => {
    try {
      setLoading(true);
      const response = await pistasApi.getAll({
        ...filters,
        search: search || undefined,
      });
      setPistas(response?.items ?? []);
    } catch (error) {
      // Suppress network errors silently - backend may not be running
      const errorMessage = (error as Error)?.message ?? '';
      if (!errorMessage?.includes?.('Network Error')) {
        showToast?.("Erro ao carregar pistas", "error");
      }
      setPistas([]);
    } finally {
      setLoading(false);
    }
  }, [filters, search, showToast]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      loadPistas?.();
    }, 300);
    return () => clearTimeout(debounce);
  }, [loadPistas]);

  const handleDelete = async (id: string) => {
    try {
      await pistasApi.delete(id);
      showToast?.("Pista removida com sucesso", "success");
      setSelectedPista(null);
      loadPistas?.();
    } catch (error) {
      console.error("Error deleting pista:", error);
      showToast?.("Erro ao remover pista", "error");
    }
  };

  const handleEdit = (pista: Pista) => {
    setSelectedPista(null);
    setEditingPista(pista);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingPista(null);
    loadPistas?.();
  };

  const activeFiltersCount =
    (filters?.tipo_acao?.length ?? 0) + (filters?.threshold?.length ?? 0);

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
                <span className="gradient-text">Pistas</span>
              </h1>
              <p className="text-gray-400 mt-2">
                Gerencie as pistas da sua campanha
              </p>
            </div>
            <AnimatedButton
              onClick={() => {
                setEditingPista(null);
                setShowForm(true);
              }}
              icon={<Plus className="w-5 h-5" />}
            >
              Nova Pista
            </AnimatedButton>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Buscar pistas..."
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
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                  <FilterDropdown
                    label="Tipo de Ação"
                    options={tipoAcaoOptions}
                    selected={filters?.tipo_acao ?? []}
                    onChange={(selected) =>
                      setFilters({ ...filters, tipo_acao: selected as TipoAcao[] })
                    }
                  />
                  <FilterDropdown
                    label="Dificuldade"
                    options={thresholdOptions}
                    selected={filters?.threshold ?? []}
                    onChange={(selected) =>
                      setFilters({ ...filters, threshold: selected as Threshold[] })
                    }
                  />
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
          <FullPageLoader text="Carregando pistas..." />
        ) : pistas?.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <Scroll className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              Nenhuma pista encontrada
            </h3>
            <p className="text-gray-500 mb-6">
              {search || activeFiltersCount > 0
                ? "Tente ajustar seus filtros ou busca"
                : "Comece adicionando sua primeira pista"}
            </p>
            <AnimatedButton
              onClick={() => {
                setEditingPista(null);
                setShowForm(true);
              }}
              icon={<Plus className="w-5 h-5" />}
            >
              Criar Pista
            </AnimatedButton>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {pistas?.map?.((pista) => (
              <motion.div key={pista?.id} variants={cardVariants}>
                <GlassCard onClick={() => setSelectedPista(pista)}>
                  {/* Image */}
                  {pista?.imagem_url && (
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={pista?.imagem_url ?? ''}
                        alt={pista?.titulo ?? ''}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/50 to-transparent" />
                    </div>
                  )}

                  <div className="p-5">
                    {/* Title */}
                    <h3 className="text-lg font-bold text-white font-poppins mb-2 line-clamp-2 group-hover:text-accent transition-colors">
                      {pista?.titulo}
                    </h3>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2 mb-3">
                      {pista?.tipo_acao && (
                        <span
                          className={`px-2 py-1 text-xs font-space rounded-full border ${
                            getTipoAcaoStyle(pista?.tipo_acao ?? '')
                          }`}
                        >
                          {tipoAcaoOptions?.find?.((o) => o?.value === pista?.tipo_acao)?.label ?? pista?.tipo_acao}
                        </span>
                      )}
                      {pista?.threshold && (
                        <span
                          className={`px-2 py-1 text-xs font-space rounded-full border ${
                            getThresholdStyle(pista?.threshold ?? '')
                          }`}
                        >
                          {thresholdOptions?.find?.((o) => o?.value === pista?.threshold)?.label ?? pista?.threshold}
                        </span>
                      )}
                    </div>

                    {/* Description */}
                    {pista?.resumo && (
                      <p className="text-gray-400 text-sm line-clamp-3 mb-3">
                        {pista?.resumo}
                      </p>
                    )}

                    {/* Additional Tags */}
                    {(pista?.tags?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {pista?.tags?.slice?.(0, 3)?.map?.((tag) => (
                          <Tag key={tag}>{tag}</Tag>
                        )) ?? null}
                        {(pista?.tags?.length ?? 0) > 3 && (
                          <span className="text-xs text-gray-500">
                            +{(pista?.tags?.length ?? 0) - 3}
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
      <PistaModal
        pista={selectedPista}
        isOpen={!!selectedPista}
        onClose={() => setSelectedPista(null)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Form Modal */}
      <PistaFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingPista(null);
        }}
        pista={editingPista}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
}
