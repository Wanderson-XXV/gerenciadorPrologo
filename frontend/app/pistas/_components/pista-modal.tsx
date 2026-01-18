"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { X, Edit, Trash2, ExternalLink, User, MapPin, Link as LinkIcon } from "lucide-react";
import { Pista } from "@/lib/types";
import Modal from "@/components/ui/modal";
import AnimatedButton from "@/components/ui/animated-button";
import Tag, { getTipoAcaoStyle, getThresholdStyle } from "@/components/ui/tag";
import ImageGallery from "@/components/ui/image-gallery";
import MarkdownRenderer from "@/components/ui/markdown-renderer";
import RelationshipCard from "@/components/ui/relationship-card";

interface PistaModalProps {
  pista: Pista | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (pista: Pista) => void;
  onDelete: (id: string) => void;
}

const tipoAcaoLabels: Record<string, string> = {
  interacao_social: "Interação Social",
  exploracao: "Exploração",
  arcanismo: "Arcanismo",
  investigacao: "Investigação",
};

const thresholdLabels: Record<string, string> = {
  simples: "Simples",
  media: "Média",
  expertise: "Expertise",
  critica: "Crítica",
};

export default function PistaModal({
  pista,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: PistaModalProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!pista) return null;

  const images = pista?.imagem_url ? [pista?.imagem_url] : [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <div className="max-h-[85vh] overflow-y-auto">
        {/* Header with Image */}
        <div className="relative">
          {images?.length > 0 && (
            <ImageGallery images={images} className="rounded-t-2xl" />
          )}
          <div className="p-6 border-b border-gray-700/50">
            <h2 className="text-2xl font-bold font-poppins">
              <span className="gradient-text">{pista?.titulo}</span>
            </h2>

            {/* Badges */}
            <div className="flex flex-wrap gap-2 mt-3">
              {pista?.tipo_acao && (
                <span
                  className={`px-3 py-1 text-sm font-space rounded-full border ${
                    getTipoAcaoStyle(pista?.tipo_acao ?? '')
                  }`}
                >
                  {tipoAcaoLabels?.[pista?.tipo_acao ?? ''] ?? pista?.tipo_acao}
                </span>
              )}
              {pista?.threshold && (
                <span
                  className={`px-3 py-1 text-sm font-space rounded-full border ${
                    getThresholdStyle(pista?.threshold ?? '')
                  }`}
                >
                  {thresholdLabels?.[pista?.threshold ?? ''] ?? pista?.threshold}
                </span>
              )}
              {pista?.tipo_pista && (
                <Tag>{pista?.tipo_pista}</Tag>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Resumo */}
          {pista?.resumo && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Resumo
              </h3>
              <p className="text-gray-300">{pista?.resumo}</p>
            </div>
          )}

          {/* Texto Completo */}
          {pista?.texto_completo && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Descrição Completa
              </h3>
              <div className="bg-dark-100/50 rounded-lg p-4">
                <MarkdownRenderer content={pista?.texto_completo ?? ''} />
              </div>
            </div>
          )}

          {/* DEFCON */}
          {(pista?.defcon_minimo || pista?.defcon_maximo) && (
            <div className="flex gap-6">
              {pista?.defcon_minimo && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    DEFCON Mínimo
                  </h3>
                  <span className="text-xl font-bold text-accent">
                    {pista?.defcon_minimo}
                  </span>
                </div>
              )}
              {pista?.defcon_maximo && (
                <div>
                  <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-1">
                    DEFCON Máximo
                  </h3>
                  <span className="text-xl font-bold text-accent">
                    {pista?.defcon_maximo}
                  </span>
                </div>
              )}
            </div>
          )}

          {/* Gatilho e Consequências */}
          <div className="grid md:grid-cols-2 gap-6">
            {pista?.gatilho_uso && (
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Gatilho de Uso
                </h3>
                <p className="text-gray-300">{pista?.gatilho_uso}</p>
              </div>
            )}
            {pista?.consequencias && (
              <div>
                <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                  Consequências
                </h3>
                <p className="text-gray-300">{pista?.consequencias}</p>
              </div>
            )}
          </div>

          {/* Notas do Mestre */}
          {pista?.notas_mestre && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-2">
                📝 Notas do Mestre
              </h3>
              <MarkdownRenderer content={pista?.notas_mestre ?? ''} />
            </div>
          )}

          {/* Tags */}
          {(pista?.tags?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {pista?.tags?.map?.((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                )) ?? null}
              </div>
            </div>
          )}

          {/* Links */}
          {(pista?.links?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Links
              </h3>
              <div className="space-y-2">
                {pista?.links?.map?.((link, idx) => (
                  <a
                    key={idx}
                    href={link?.url ?? '#'}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2 text-accent-light hover:text-accent transition-colors"
                  >
                    <LinkIcon className="w-4 h-4" />
                    <span>{link?.titulo ?? link?.url}</span>
                    <ExternalLink className="w-3 h-3" />
                  </a>
                )) ?? null}
              </div>
            </div>
          )}

          {/* NPCs Relacionados */}
          {(pista?.npcs?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />
                NPCs Relacionados
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {pista?.npcs?.map?.((npc) => (
                  <RelationshipCard
                    key={npc?.id}
                    id={npc?.id ?? ''}
                    name={npc?.nome ?? ''}
                    description={npc?.descricao_curta}
                    type="npc"
                    onClick={() => window.open(`/npcs?id=${npc?.id}`, "_blank")}
                  />
                )) ?? null}
              </div>
            </div>
          )}

          {/* Locais Relacionados */}
          {(pista?.locais?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Locais Relacionados
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {pista?.locais?.map?.((local) => (
                  <RelationshipCard
                    key={local?.id}
                    id={local?.id ?? ''}
                    name={local?.nome ?? ''}
                    description={local?.descricao_curta}
                    type="local"
                    onClick={() => window.open(`/locais?id=${local?.id}`, "_blank")}
                  />
                )) ?? null}
              </div>
            </div>
          )}
        </div>

        {/* Footer Actions */}
        <div className="p-6 border-t border-gray-700/50 flex justify-between">
          <AnimatedButton
            variant="danger"
            onClick={() => setShowDeleteConfirm(true)}
            icon={<Trash2 className="w-4 h-4" />}
          >
            Excluir
          </AnimatedButton>
          <div className="flex gap-3">
            <AnimatedButton variant="secondary" onClick={onClose}>
              Fechar
            </AnimatedButton>
            <AnimatedButton
              onClick={() => onEdit?.(pista)}
              icon={<Edit className="w-4 h-4" />}
            >
              Editar
            </AnimatedButton>
          </div>
        </div>
      </div>

      {/* Delete Confirmation */}
      <AnimatePresence>
        {showDeleteConfirm && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="absolute inset-0 bg-black/70 flex items-center justify-center rounded-2xl"
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-dark-100 p-6 rounded-xl max-w-sm mx-4"
            >
              <h3 className="text-lg font-bold text-white mb-2">Confirmar exclusão</h3>
              <p className="text-gray-400 mb-4">
                Tem certeza que deseja excluir a pista "{pista?.titulo}"? Esta ação não pode ser desfeita.
              </p>
              <div className="flex gap-3 justify-end">
                <AnimatedButton
                  variant="secondary"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancelar
                </AnimatedButton>
                <AnimatedButton
                  variant="danger"
                  onClick={() => {
                    onDelete?.(pista?.id ?? '');
                    setShowDeleteConfirm(false);
                  }}
                >
                  Excluir
                </AnimatedButton>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </Modal>
  );
}
