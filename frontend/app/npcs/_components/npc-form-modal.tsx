"use client";

import { useState, useEffect } from "react";
import { NPC, NPCCreate, StatusNPC, Link } from "@/lib/types";
import { npcsApi, pistasApi, locaisApi } from "@/lib/api";
import { useToast } from "@/components/providers/toast-provider";
import Modal from "@/components/ui/modal";
import AnimatedButton from "@/components/ui/animated-button";
import InputField from "@/components/ui/input-field";
import TextareaField from "@/components/ui/textarea-field";
import FilterDropdown from "@/components/ui/filter-dropdown";
import TagInput from "@/components/ui/tag-input";
import { Save, X, Plus, Trash2, Image as ImageIcon } from "lucide-react";

interface NPCFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  npc?: NPC | null;
  onSuccess: () => void;
}

const statusOptions = [
  { value: "vivo", label: "Vivo" },
  { value: "morto", label: "Morto" },
  { value: "desconhecido", label: "Desconhecido" },
];

const emptyForm: NPCCreate = {
  nome: "",
  papel: "",
  status: "vivo",
  conhecido: false,
  importante: false,
  idade_aparente: undefined,
  descricao_curta: "",
  aparencia: "",
  personalidade: "",
  motivacoes: "",
  segredos: "",
  tags: [],
  imagens: [],
  notas_mestre: "",
  links: [],
  pista_ids: [],
  local_ids: [],
};

export default function NPCFormModal({
  isOpen,
  onClose,
  npc,
  onSuccess,
}: NPCFormModalProps) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState<NPCCreate>(emptyForm);
  const [loading, setSaving] = useState(false);
  const [pistas, setPistas] = useState<{ value: string; label: string }[]>([]);
  const [locais, setLocais] = useState<{ value: string; label: string }[]>([]);

  const isEditing = !!npc;

  useEffect(() => {
    if (npc) {
      setFormData({
        nome: npc?.nome ?? "",
        papel: npc?.papel ?? "",
        status: npc?.status ?? "vivo",
        conhecido: npc?.conhecido ?? false,
        importante: npc?.importante ?? false,
        idade_aparente: npc?.idade_aparente,
        descricao_curta: npc?.descricao_curta ?? "",
        aparencia: npc?.aparencia ?? "",
        personalidade: npc?.personalidade ?? "",
        motivacoes: npc?.motivacoes ?? "",
        segredos: npc?.segredos ?? "",
        tags: npc?.tags ?? [],
        imagens: npc?.imagens ?? [],
        notas_mestre: npc?.notas_mestre ?? "",
        links: npc?.links ?? [],
        pista_ids: npc?.pistas?.map?.((p) => p?.id) ?? [],
        local_ids: npc?.locais?.map?.((l) => l?.id) ?? [],
      });
    } else {
      setFormData(emptyForm);
    }
  }, [npc, isOpen]);

  useEffect(() => {
    const loadRelationships = async () => {
      try {
        const [pistasRes, locaisRes] = await Promise.all([
          pistasApi.getAll(),
          locaisApi.getAll(),
        ]);
        setPistas(
          pistasRes?.items?.map?.((p) => ({ value: p?.id ?? '', label: p?.titulo ?? '' })) ?? []
        );
        setLocais(
          locaisRes?.items?.map?.((l) => ({ value: l?.id ?? '', label: l?.nome ?? '' })) ?? []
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
      if (isEditing && npc?.id) {
        await npcsApi.update(npc?.id, formData);
        showToast?.("NPC atualizado com sucesso", "success");
      } else {
        await npcsApi.create(formData);
        showToast?.("NPC criado com sucesso", "success");
      }
      onSuccess?.();
    } catch (error) {
      console.error("Error saving NPC:", error);
      showToast?.("Erro ao salvar NPC", "error");
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof NPCCreate, value: unknown) => {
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Editar NPC" : "Novo NPC"}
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
              placeholder="Nome do NPC"
              required
            />
            <InputField
              label="Papel/Ocupação"
              name="papel"
              value={formData?.papel ?? ''}
              onChange={(v) => updateField("papel", v)}
              placeholder="Ex: Comerciante, Guarda, etc."
            />
          </div>

          {/* Status e Idade */}
          <div className="grid md:grid-cols-3 gap-4">
            <FilterDropdown
              label="Status"
              options={statusOptions}
              selected={formData?.status ? [formData?.status] : []}
              onChange={(s) => updateField("status", s?.[0] as StatusNPC)}
              multiple={false}
              placeholder="Selecionar status"
            />
            <InputField
              label="Idade Aparente"
              name="idade_aparente"
              type="number"
              value={formData?.idade_aparente ?? ''}
              onChange={(v) => updateField("idade_aparente", v ? parseInt(v) : undefined)}
              placeholder="Ex: 35"
            />
            <div className="flex gap-4 items-end">
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData?.conhecido ?? false}
                  onChange={(e) => updateField("conhecido", e?.target?.checked)}
                  className="w-4 h-4 rounded border-gray-700 bg-dark-100 text-accent focus:ring-accent"
                />
                <span className="text-sm text-gray-300">Conhecido</span>
              </label>
              <label className="flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={formData?.importante ?? false}
                  onChange={(e) => updateField("importante", e?.target?.checked)}
                  className="w-4 h-4 rounded border-gray-700 bg-dark-100 text-accent focus:ring-accent"
                />
                <span className="text-sm text-gray-300">Importante</span>
              </label>
            </div>
          </div>

          {/* Descrição Curta */}
          <TextareaField
            label="Descrição Curta"
            name="descricao_curta"
            value={formData?.descricao_curta ?? ''}
            onChange={(v) => updateField("descricao_curta", v)}
            placeholder="Descrição breve do NPC"
            rows={2}
          />

          {/* Aparência */}
          <TextareaField
            label="Aparência (Markdown)"
            name="aparencia"
            value={formData?.aparencia ?? ''}
            onChange={(v) => updateField("aparencia", v)}
            placeholder="Descrição da aparência física"
            rows={3}
            helperText="Suporta formatação Markdown"
          />

          {/* Personalidade, Motivações, Segredos */}
          <div className="grid md:grid-cols-3 gap-4">
            <TextareaField
              label="Personalidade"
              name="personalidade"
              value={formData?.personalidade ?? ''}
              onChange={(v) => updateField("personalidade", v)}
              placeholder="Traços de personalidade"
              rows={3}
            />
            <TextareaField
              label="Motivações"
              name="motivacoes"
              value={formData?.motivacoes ?? ''}
              onChange={(v) => updateField("motivacoes", v)}
              placeholder="O que motiva este NPC?"
              rows={3}
            />
            <TextareaField
              label="Segredos"
              name="segredos"
              value={formData?.segredos ?? ''}
              onChange={(v) => updateField("segredos", v)}
              placeholder="Segredos ocultos"
              rows={3}
            />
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
              label="Locais Relacionados"
              options={locais}
              selected={formData?.local_ids ?? []}
              onChange={(v) => updateField("local_ids", v)}
              multiple
              placeholder="Selecionar Locais"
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
            {isEditing ? "Salvar Alterações" : "Criar NPC"}
          </AnimatedButton>
        </div>
      </form>
    </Modal>
  );
}
