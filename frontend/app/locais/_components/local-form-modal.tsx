"use client";

import { useState, useEffect } from "react";
import { Local, LocalCreate, Link } from "@/lib/types";
import { locaisApi, pistasApi, npcsApi } from "@/lib/api";
import { useToast } from "@/components/providers/toast-provider";
import Modal from "@/components/ui/modal";
import AnimatedButton from "@/components/ui/animated-button";
import InputField from "@/components/ui/input-field";
import TextareaField from "@/components/ui/textarea-field";
import FilterDropdown from "@/components/ui/filter-dropdown";
import TagInput from "@/components/ui/tag-input";
import { Save, X, Plus, Trash2, Image as ImageIcon } from "lucide-react";

interface LocalFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  local?: Local | null;
  onSuccess: () => void;
}

const emptyForm: LocalCreate = {
  nome: "",
  tipo_local: "",
  descricao_curta: "",
  descricao_detalhada: "",
  atmosfera: "",
  ganchos: [],
  tags: [],
  imagens: [],
  notas_mestre: "",
  links: [],
  pista_ids: [],
  npc_ids: [],
};

export default function LocalFormModal({
  isOpen,
  onClose,
  local,
  onSuccess,
}: LocalFormModalProps) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState<LocalCreate>(emptyForm);
  const [loading, setSaving] = useState(false);
  const [pistas, setPistas] = useState<{ value: string; label: string }[]>([]);
  const [npcs, setNpcs] = useState<{ value: string; label: string }[]>([]);

  const isEditing = !!local;

  useEffect(() => {
    if (local) {
      setFormData({
        nome: local?.nome ?? "",
        tipo_local: local?.tipo_local ?? "",
        descricao_curta: local?.descricao_curta ?? "",
        descricao_detalhada: local?.descricao_detalhada ?? "",
        atmosfera: local?.atmosfera ?? "",
        ganchos: local?.ganchos ?? [],
        tags: local?.tags ?? [],
        imagens: local?.imagens ?? [],
        notas_mestre: local?.notas_mestre ?? "",
        links: local?.links ?? [],
        pista_ids: local?.pistas?.map?.((p) => p?.id) ?? [],
        npc_ids: local?.npcs?.map?.((n) => n?.id) ?? [],
      });
    } else {
      setFormData(emptyForm);
    }
  }, [local, isOpen]);

  useEffect(() => {
    const loadRelationships = async () => {
      try {
        const [pistasRes, npcsRes] = await Promise.all([
          pistasApi.getAll(),
          npcsApi.getAll(),
        ]);
        setPistas(
          pistasRes?.items?.map?.((p) => ({ value: p?.id ?? '', label: p?.titulo ?? '' })) ?? []
        );
        setNpcs(
          npcsRes?.items?.map?.((n) => ({ value: n?.id ?? '', label: n?.nome ?? '' })) ?? []
        );
      } catch (error) {
        console.error("Error loading relationships:", error);
      }
    };
    if (isOpen) {
      loadRelationships?.();
    }
  }, [isOpen]);

  const handleSubmit = async (e: React.FormEvent) => {
    e?.preventDefault?.();
    if (!formData?.nome?.trim?.()) {
      showToast?.("Nome é obrigatório", "error");
      return;
    }

    try {
      setSaving(true);
      if (isEditing && local?.id) {
        await locaisApi.update(local?.id, formData);
        showToast?.("Local atualizado com sucesso", "success");
      } else {
        await locaisApi.create(formData);
        showToast?.("Local criado com sucesso", "success");
      }
      onSuccess?.();
    } catch (error) {
      console.error("Error saving local:", error);
      showToast?.("Erro ao salvar local", "error");
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof LocalCreate, value: unknown) => {
    setFormData((prev) => ({ ...(prev ?? {}), [field]: value }));
  };

  const addLink = () => {
    updateField("links", [...(formData?.links ?? []), { titulo: "", url: "", tipo: "" }]);
  };

  const updateLink = (index: number, field: keyof Link, value: string) => {
    const newLinks = [...(formData?.links ?? [])];
    if (newLinks?.[index]) {
      newLinks[index] = { ...(newLinks?.[index] ?? {}), [field]: value };
    }
    updateField("links", newLinks);
  };

  const removeLink = (index: number) => {
    updateField("links", formData?.links?.filter?.((_, i) => i !== index) ?? []);
  };

  const addImage = () => {
    updateField("imagens", [...(formData?.imagens ?? []), ""]);
  };

  const updateImage = (index: number, value: string) => {
    const newImages = [...(formData?.imagens ?? [])];
    newImages[index] = value;
    updateField("imagens", newImages);
  };

  const removeImage = (index: number) => {
    updateField("imagens", formData?.imagens?.filter?.((_, i) => i !== index) ?? []);
  };

  const addGancho = () => {
    updateField("ganchos", [...(formData?.ganchos ?? []), ""]);
  };

  const updateGancho = (index: number, value: string) => {
    const newGanchos = [...(formData?.ganchos ?? [])];
    newGanchos[index] = value;
    updateField("ganchos", newGanchos);
  };

  const removeGancho = (index: number) => {
    updateField("ganchos", formData?.ganchos?.filter?.((_, i) => i !== index) ?? []);
  };

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Editar Local" : "Novo Local"}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <InputField
              label="Nome"
              name="nome"
              value={formData?.nome ?? ''}
              onChange={(v) => updateField("nome", v)}
              placeholder="Nome do local"
              required
            />
            <InputField
              label="Tipo de Local"
              name="tipo_local"
              value={formData?.tipo_local ?? ''}
              onChange={(v) => updateField("tipo_local", v)}
              placeholder="Ex: Taverna, Floresta, Castelo"
            />
          </div>

          {/* Descrição Curta */}
          <TextareaField
            label="Descrição Curta"
            name="descricao_curta"
            value={formData?.descricao_curta ?? ''}
            onChange={(v) => updateField("descricao_curta", v)}
            placeholder="Descrição breve do local"
            rows={2}
          />

          {/* Descrição Detalhada */}
          <TextareaField
            label="Descrição Detalhada (Markdown)"
            name="descricao_detalhada"
            value={formData?.descricao_detalhada ?? ''}
            onChange={(v) => updateField("descricao_detalhada", v)}
            placeholder="Descrição completa do local (suporta Markdown)"
            rows={5}
            helperText="Suporta formatação Markdown"
          />

          {/* Atmosfera */}
          <TextareaField
            label="Atmosfera"
            name="atmosfera"
            value={formData?.atmosfera ?? ''}
            onChange={(v) => updateField("atmosfera", v)}
            placeholder="Descreva o clima e a sensação do local"
            rows={2}
          />

          {/* Ganchos */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-300">Ganchos Narrativos</label>
              <button
                type="button"
                onClick={addGancho}
                className="text-accent-light hover:text-accent text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Adicionar Gancho
              </button>
            </div>
            <div className="space-y-2">
              {formData?.ganchos?.map?.((gancho, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={gancho ?? ''}
                    onChange={(e) => updateGancho(idx, e?.target?.value ?? '')}
                    placeholder="Gancho narrativo"
                    className="flex-1 px-3 py-2 bg-dark-100 border border-gray-700 rounded-lg text-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeGancho(idx)}
                    className="p-2 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )) ?? null}
            </div>
          </div>

          {/* Imagens */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-300">Imagens</label>
              <button
                type="button"
                onClick={addImage}
                className="text-accent-light hover:text-accent text-sm flex items-center gap-1"
              >
                <ImageIcon className="w-4 h-4" />
                Adicionar Imagem
              </button>
            </div>
            <div className="space-y-2">
              {formData?.imagens?.map?.((img, idx) => (
                <div key={idx} className="flex gap-2">
                  <input
                    type="text"
                    value={img ?? ''}
                    onChange={(e) => updateImage(idx, e?.target?.value ?? '')}
                    placeholder="URL da imagem"
                    className="flex-1 px-3 py-2 bg-dark-100 border border-gray-700 rounded-lg text-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeImage(idx)}
                    className="p-2 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )) ?? null}
            </div>
          </div>

          {/* Notas do Mestre */}
          <TextareaField
            label="Notas do Mestre"
            name="notas_mestre"
            value={formData?.notas_mestre ?? ''}
            onChange={(v) => updateField("notas_mestre", v)}
            placeholder="Notas privadas para o mestre"
            rows={3}
          />

          {/* Tags */}
          <TagInput
            label="Tags"
            tags={formData?.tags ?? []}
            onChange={(v) => updateField("tags", v)}
            placeholder="Adicionar tag..."
          />

          {/* Links */}
          <div>
            <div className="flex items-center justify-between mb-2">
              <label className="text-sm font-medium text-gray-300">Links</label>
              <button
                type="button"
                onClick={addLink}
                className="text-accent-light hover:text-accent text-sm flex items-center gap-1"
              >
                <Plus className="w-4 h-4" />
                Adicionar Link
              </button>
            </div>
            <div className="space-y-3">
              {formData?.links?.map?.((link, idx) => (
                <div key={idx} className="flex gap-2 items-start">
                  <input
                    type="text"
                    value={link?.titulo ?? ''}
                    onChange={(e) => updateLink(idx, "titulo", e?.target?.value ?? '')}
                    placeholder="Título"
                    className="flex-1 px-3 py-2 bg-dark-100 border border-gray-700 rounded-lg text-white text-sm"
                  />
                  <input
                    type="text"
                    value={link?.url ?? ''}
                    onChange={(e) => updateLink(idx, "url", e?.target?.value ?? '')}
                    placeholder="URL"
                    className="flex-1 px-3 py-2 bg-dark-100 border border-gray-700 rounded-lg text-white text-sm"
                  />
                  <button
                    type="button"
                    onClick={() => removeLink(idx)}
                    className="p-2 text-red-400 hover:text-red-300"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              )) ?? null}
            </div>
          </div>

          {/* Relacionamentos */}
          <div className="grid md:grid-cols-2 gap-4">
            <FilterDropdown
              label="Pistas Relacionadas"
              options={pistas}
              selected={formData?.pista_ids ?? []}
              onChange={(v) => updateField("pista_ids", v)}
              multiple
              placeholder="Selecionar Pistas"
            />
            <FilterDropdown
              label="NPCs Relacionados"
              options={npcs}
              selected={formData?.npc_ids ?? []}
              onChange={(v) => updateField("npc_ids", v)}
              multiple
              placeholder="Selecionar NPCs"
            />
          </div>
        </div>

        {/* Footer */}
        <div className="p-6 border-t border-gray-700/50 flex justify-end gap-3">
          <AnimatedButton
            type="button"
            variant="secondary"
            onClick={onClose}
            disabled={loading}
            icon={<X className="w-4 h-4" />}
          >
            Cancelar
          </AnimatedButton>
          <AnimatedButton
            type="submit"
            loading={loading}
            icon={<Save className="w-4 h-4" />}
          >
            {isEditing ? "Salvar Alterações" : "Criar Local"}
          </AnimatedButton>
        </div>
      </form>
    </Modal>
  );
}
