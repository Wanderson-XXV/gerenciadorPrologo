"use client";

import { useState, useEffect } from "react";
import { Pista, PistaCreate, TipoAcao, Threshold, Link } from "@/lib/types";
import { pistasApi, npcsApi, locaisApi } from "@/lib/api";
import { useToast } from "@/components/providers/toast-provider";
import Modal from "@/components/ui/modal";
import AnimatedButton from "@/components/ui/animated-button";
import InputField from "@/components/ui/input-field";
import TextareaField from "@/components/ui/textarea-field";
import FilterDropdown from "@/components/ui/filter-dropdown";
import TagInput from "@/components/ui/tag-input";
import { Save, X, Plus, Trash2 } from "lucide-react";

interface PistaFormModalProps {
  isOpen: boolean;
  onClose: () => void;
  pista?: Pista | null;
  onSuccess: () => void;
}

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

const emptyForm: PistaCreate = {
  titulo: "",
  tipo_pista: "",
  tipo_acao: undefined,
  threshold: undefined,
  resumo: "",
  texto_completo: "",
  tags: [],
  defcon_minimo: undefined,
  defcon_maximo: undefined,
  gatilho_uso: "",
  consequencias: "",
  imagem_url: "",
  notas_mestre: "",
  links: [],
  npc_ids: [],
  local_ids: [],
};

export default function PistaFormModal({
  isOpen,
  onClose,
  pista,
  onSuccess,
}: PistaFormModalProps) {
  const { showToast } = useToast();
  const [formData, setFormData] = useState<PistaCreate>(emptyForm);
  const [loading, setSaving] = useState(false);
  const [npcs, setNpcs] = useState<{ value: string; label: string }[]>([]);
  const [locais, setLocais] = useState<{ value: string; label: string }[]>([]);

  const isEditing = !!pista;

  useEffect(() => {
    if (pista) {
      setFormData({
        titulo: pista?.titulo ?? "",
        tipo_pista: pista?.tipo_pista ?? "",
        tipo_acao: pista?.tipo_acao,
        threshold: pista?.threshold,
        resumo: pista?.resumo ?? "",
        texto_completo: pista?.texto_completo ?? "",
        tags: pista?.tags ?? [],
        defcon_minimo: pista?.defcon_minimo,
        defcon_maximo: pista?.defcon_maximo,
        gatilho_uso: pista?.gatilho_uso ?? "",
        consequencias: pista?.consequencias ?? "",
        imagem_url: pista?.imagem_url ?? "",
        notas_mestre: pista?.notas_mestre ?? "",
        links: pista?.links ?? [],
        npc_ids: pista?.npcs?.map?.((n) => n?.id) ?? [],
        local_ids: pista?.locais?.map?.((l) => l?.id) ?? [],
      });
    } else {
      setFormData(emptyForm);
    }
  }, [pista, isOpen]);

  useEffect(() => {
    const loadRelationships = async () => {
      try {
        const [npcsRes, locaisRes] = await Promise.all([
          npcsApi.getAll(),
          locaisApi.getAll(),
        ]);
        setNpcs(
          npcsRes?.items?.map?.((n) => ({ value: n?.id ?? '', label: n?.nome ?? '' })) ?? []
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
    if (!formData?.titulo?.trim?.()) {
      showToast?.("Título é obrigatório", "error");
      return;
    }

    try {
      setSaving(true);
      if (isEditing && pista?.id) {
        await pistasApi.update(pista?.id, formData);
        showToast?.("Pista atualizada com sucesso", "success");
      } else {
        await pistasApi.create(formData);
        showToast?.("Pista criada com sucesso", "success");
      }
      onSuccess?.();
    } catch (error) {
      console.error("Error saving pista:", error);
      showToast?.("Erro ao salvar pista", "error");
    } finally {
      setSaving(false);
    }
  };

  const updateField = (field: keyof PistaCreate, value: unknown) => {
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

  return (
    <Modal
      isOpen={isOpen}
      onClose={onClose}
      title={isEditing ? "Editar Pista" : "Nova Pista"}
      size="xl"
    >
      <form onSubmit={handleSubmit} className="max-h-[75vh] overflow-y-auto">
        <div className="p-6 space-y-6">
          {/* Basic Info */}
          <div className="grid md:grid-cols-2 gap-4">
            <InputField
              label="Título"
              name="titulo"
              value={formData?.titulo ?? ''}
              onChange={(v) => updateField("titulo", v)}
              placeholder="Título da pista"
              required
            />
            <InputField
              label="Tipo de Pista"
              name="tipo_pista"
              value={formData?.tipo_pista ?? ''}
              onChange={(v) => updateField("tipo_pista", v)}
              placeholder="Ex: Documento, Testemunho, etc."
            />
          </div>

          {/* Tipo Ação e Threshold */}
          <div className="grid md:grid-cols-2 gap-4">
            <FilterDropdown
              label="Tipo de Ação"
              options={tipoAcaoOptions}
              selected={formData?.tipo_acao ? [formData?.tipo_acao] : []}
              onChange={(s) => updateField("tipo_acao", s?.[0] as TipoAcao)}
              multiple={false}
              placeholder="Selecionar tipo"
            />
            <FilterDropdown
              label="Dificuldade (Threshold)"
              options={thresholdOptions}
              selected={formData?.threshold ? [formData?.threshold] : []}
              onChange={(s) => updateField("threshold", s?.[0] as Threshold)}
              multiple={false}
              placeholder="Selecionar dificuldade"
            />
          </div>

          {/* Resumo */}
          <TextareaField
            label="Resumo"
            name="resumo"
            value={formData?.resumo ?? ''}
            onChange={(v) => updateField("resumo", v)}
            placeholder="Resumo breve da pista"
            rows={2}
          />

          {/* Texto Completo */}
          <TextareaField
            label="Texto Completo (Markdown)"
            name="texto_completo"
            value={formData?.texto_completo ?? ''}
            onChange={(v) => updateField("texto_completo", v)}
            placeholder="Descrição completa da pista (suporta Markdown)"
            rows={5}
            helperText="Suporta formatação Markdown"
          />

          {/* DEFCON */}
          <div className="grid md:grid-cols-2 gap-4">
            <InputField
              label="DEFCON Mínimo"
              name="defcon_minimo"
              type="number"
              value={formData?.defcon_minimo ?? ''}
              onChange={(v) => updateField("defcon_minimo", v ? parseInt(v) : undefined)}
              placeholder="1-5"
            />
            <InputField
              label="DEFCON Máximo"
              name="defcon_maximo"
              type="number"
              value={formData?.defcon_maximo ?? ''}
              onChange={(v) => updateField("defcon_maximo", v ? parseInt(v) : undefined)}
              placeholder="1-5"
            />
          </div>

          {/* Gatilho e Consequências */}
          <div className="grid md:grid-cols-2 gap-4">
            <TextareaField
              label="Gatilho de Uso"
              name="gatilho_uso"
              value={formData?.gatilho_uso ?? ''}
              onChange={(v) => updateField("gatilho_uso", v)}
              placeholder="Quando esta pista deve ser revelada?"
              rows={2}
            />
            <TextareaField
              label="Consequências"
              name="consequencias"
              value={formData?.consequencias ?? ''}
              onChange={(v) => updateField("consequencias", v)}
              placeholder="O que acontece quando revelada?"
              rows={2}
            />
          </div>

          {/* Imagem */}
          <InputField
            label="URL da Imagem"
            name="imagem_url"
            value={formData?.imagem_url ?? ''}
            onChange={(v) => updateField("imagem_url", v)}
            placeholder="https://blogger.googleusercontent.com/img/b/R29vZ2xl/AVvXsEhxPdFTvBWZCuyFgbA8W80EMgPARt7saYsBfg1p-2fo4QJHWUEeYG7Xz8OjSwO57df0i-ws6rH4UDBUQRPfeqt-iUDwgnTxAztuzjuyj_R55IMNtBN2xmwJV5QMLtfULV39WoHUISTkrD0S/s1600/opera11ValidatesNumericRangeForNumberTooLow.png"
          />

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
              label="NPCs Relacionados"
              options={npcs}
              selected={formData?.npc_ids ?? []}
              onChange={(v) => updateField("npc_ids", v)}
              multiple
              placeholder="Selecionar NPCs"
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
            {isEditing ? "Salvar Alterações" : "Criar Pista"}
          </AnimatedButton>
        </div>
      </form>
    </Modal>
  );
}
