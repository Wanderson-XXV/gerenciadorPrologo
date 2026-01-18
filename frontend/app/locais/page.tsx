"use client";

import { useState, useEffect, useCallback } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Plus, MapPin, Filter, X } from "lucide-react";
import { locaisApi } from "@/lib/api";
import { Local, LocalFilters } from "@/lib/types";
import { useToast } from "@/components/providers/toast-provider";
import GlassCard from "@/components/ui/glass-card";
import Tag from "@/components/ui/tag";
import AnimatedButton from "@/components/ui/animated-button";
import SearchBar from "@/components/ui/search-bar";
import TagInput from "@/components/ui/tag-input";
import { FullPageLoader } from "@/components/ui/loading-spinner";
import LocalModal from "./_components/local-modal";
import LocalFormModal from "./_components/local-form-modal";
import Image from "next/image";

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

export default function LocaisPage() {
  const { showToast } = useToast();
  const [locais, setLocais] = useState<Local[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [filters, setFilters] = useState<LocalFilters>({});
  const [showFilters, setShowFilters] = useState(false);
  const [selectedLocal, setSelectedLocal] = useState<Local | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [editingLocal, setEditingLocal] = useState<Local | null>(null);
  const [tipoLocalOptions, setTipoLocalOptions] = useState<string[]>([]);

  const loadLocais = useCallback(async () => {
    try {
      setLoading(true);
      const response = await locaisApi.getAll({
        ...filters,
        search: search || undefined,
      });
      setLocais(response?.items ?? []);
      
      // Extract unique tipo_local values for filter options
      const tipos = [...new Set(response?.items?.map?.((l) => l?.tipo_local)?.filter?.(Boolean))] as string[];
      setTipoLocalOptions(tipos);
    } catch (error) {
      // Suppress network errors silently - backend may not be running
      const errorMessage = (error as Error)?.message ?? '';
      if (!errorMessage?.includes?.('Network Error')) {
        showToast?.("Erro ao carregar locais", "error");
      }
      setLocais([]);
    } finally {
      setLoading(false);
    }
  }, [filters, search, showToast]);

  useEffect(() => {
    const debounce = setTimeout(() => {
      loadLocais?.();
    }, 300);
    return () => clearTimeout(debounce);
  }, [loadLocais]);

  const handleDelete = async (id: string) => {
    try {
      await locaisApi.delete(id);
      showToast?.("Local removido com sucesso", "success");
      setSelectedLocal(null);
      loadLocais?.();
    } catch (error) {
      console.error("Error deleting local:", error);
      showToast?.("Erro ao remover local", "error");
    }
  };

  const handleEdit = (local: Local) => {
    setSelectedLocal(null);
    setEditingLocal(local);
    setShowForm(true);
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingLocal(null);
    loadLocais?.();
  };

  const activeFiltersCount =
    (filters?.tipo_local?.length ?? 0) + (filters?.tags?.length ?? 0);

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
                <span className="gradient-text">Locais</span>
              </h1>
              <p className="text-gray-400 mt-2">
                Gerencie os locais da sua campanha
              </p>
            </div>
            <AnimatedButton
              onClick={() => {
                setEditingLocal(null);
                setShowForm(true);
              }}
              icon={<Plus className="w-5 h-5" />}
            >
              Novo Local
            </AnimatedButton>
          </div>

          {/* Search and Filters */}
          <div className="flex flex-col lg:flex-row gap-4">
            <div className="flex-1">
              <SearchBar
                value={search}
                onChange={setSearch}
                placeholder="Buscar locais..."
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
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-medium text-gray-400 mb-1.5">
                      Tipo de Local
                    </label>
                    <div className="flex flex-wrap gap-2">
                      {tipoLocalOptions?.map?.((tipo) => (
                        <button
                          key={tipo}
                          onClick={() => {
                            const newTipos = filters?.tipo_local?.includes?.(tipo)
                              ? filters?.tipo_local?.filter?.((t) => t !== tipo) ?? []
                              : [...(filters?.tipo_local ?? []), tipo];
                            setFilters({ ...filters, tipo_local: newTipos });
                          }}
                          className={`px-3 py-1.5 rounded-lg text-sm transition-colors ${
                            filters?.tipo_local?.includes?.(tipo)
                              ? "bg-accent text-white"
                              : "bg-dark-100 text-gray-300 hover:bg-dark-200"
                          }`}
                        >
                          {tipo}
                        </button>
                      )) ?? null}
                      {tipoLocalOptions?.length === 0 && (
                        <span className="text-gray-500 text-sm">Nenhum tipo disponível</span>
                      )}
                    </div>
                  </div>
                  <TagInput
                    label="Filtrar por Tags"
                    tags={filters?.tags ?? []}
                    onChange={(tags) => setFilters({ ...filters, tags })}
                    placeholder="Adicionar tag para filtrar..."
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
          <FullPageLoader text="Carregando locais..." />
        ) : locais?.length === 0 ? (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-16"
          >
            <MapPin className="w-16 h-16 text-gray-600 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-400 mb-2">
              Nenhum local encontrado
            </h3>
            <p className="text-gray-500 mb-6">
              {search || activeFiltersCount > 0
                ? "Tente ajustar seus filtros ou busca"
                : "Comece adicionando seu primeiro local"}
            </p>
            <AnimatedButton
              onClick={() => {
                setEditingLocal(null);
                setShowForm(true);
              }}
              icon={<Plus className="w-5 h-5" />}
            >
              Criar Local
            </AnimatedButton>
          </motion.div>
        ) : (
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="grid md:grid-cols-2 lg:grid-cols-3 gap-6"
          >
            {locais?.map?.((local) => (
              <motion.div key={local?.id} variants={cardVariants}>
                <GlassCard onClick={() => setSelectedLocal(local)}>
                  {/* Image */}
                  {local?.imagens?.[0] && (
                    <div className="relative h-40 overflow-hidden">
                      <Image
                        src={local?.imagens?.[0] ?? ''}
                        alt={local?.nome ?? ''}
                        fill
                        className="object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-dark via-dark/50 to-transparent" />
                    </div>
                  )}

                  <div className="p-5">
                    {/* Title */}
                    <h3 className="text-lg font-bold text-white font-poppins mb-1 line-clamp-1 group-hover:text-accent transition-colors">
                      {local?.nome}
                    </h3>

                    {/* Tipo de Local */}
                    {local?.tipo_local && (
                      <span className="inline-block px-2 py-1 bg-green-500/10 text-green-400 text-xs font-space rounded-full border border-green-500/20 mb-2">
                        {local?.tipo_local}
                      </span>
                    )}

                    {/* Description */}
                    {local?.descricao_curta && (
                      <p className="text-gray-400 text-sm line-clamp-2 mb-3">
                        {local?.descricao_curta}
                      </p>
                    )}

                    {/* Tags */}
                    {(local?.tags?.length ?? 0) > 0 && (
                      <div className="flex flex-wrap gap-1">
                        {local?.tags?.slice?.(0, 3)?.map?.((tag) => (
                          <Tag key={tag}>{tag}</Tag>
                        )) ?? null}
                        {(local?.tags?.length ?? 0) > 3 && (
                          <span className="text-xs text-gray-500">
                            +{(local?.tags?.length ?? 0) - 3}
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
      <LocalModal
        local={selectedLocal}
        isOpen={!!selectedLocal}
        onClose={() => setSelectedLocal(null)}
        onEdit={handleEdit}
        onDelete={handleDelete}
      />

      {/* Form Modal */}
      <LocalFormModal
        isOpen={showForm}
        onClose={() => {
          setShowForm(false);
          setEditingLocal(null);
        }}
        local={editingLocal}
        onSuccess={handleFormSuccess}
      />
    </div>
  );
}
