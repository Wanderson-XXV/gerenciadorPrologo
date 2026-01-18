"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Edit, Trash2, ExternalLink, Scroll, User, Link as LinkIcon, Lightbulb } from "lucide-react";
import { Local } from "@/lib/types";
import Modal from "@/components/ui/modal";
import AnimatedButton from "@/components/ui/animated-button";
import Tag from "@/components/ui/tag";
import ImageGallery from "@/components/ui/image-gallery";
import MarkdownRenderer from "@/components/ui/markdown-renderer";
import RelationshipCard from "@/components/ui/relationship-card";

interface LocalModalProps {
  local: Local | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (local: Local) => void;
  onDelete: (id: string) => void;
}

export default function LocalModal({
  local,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: LocalModalProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!local) return null;

  const images = local?.imagens ?? [];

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
              <span className="gradient-text">{local?.nome}</span>
            </h2>

            {/* Tipo de Local */}
            {local?.tipo_local && (
              <span className="inline-block mt-2 px-3 py-1 bg-green-500/10 text-green-400 text-sm font-space rounded-full border border-green-500/20">
                {local?.tipo_local}
              </span>
            )}
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Descrição Curta */}
          {local?.descricao_curta && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Descrição
              </h3>
              <p className="text-gray-300">{local?.descricao_curta}</p>
            </div>
          )}

          {/* Descrição Detalhada */}
          {local?.descricao_detalhada && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Descrição Detalhada
              </h3>
              <div className="bg-dark-100/50 rounded-lg p-4">
                <MarkdownRenderer content={local?.descricao_detalhada ?? ''} />
              </div>
            </div>
          )}

          {/* Atmosfera */}
          {local?.atmosfera && (
            <div className="bg-purple-500/10 border border-purple-500/20 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-purple-400 mb-2">
                ✨ Atmosfera
              </h3>
              <p className="text-gray-300">{local?.atmosfera}</p>
            </div>
          )}

          {/* Ganchos */}
          {(local?.ganchos?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Lightbulb className="w-4 h-4 text-yellow-400" />
                Ganchos Narrativos
              </h3>
              <ul className="space-y-2">
                {local?.ganchos?.map?.((gancho, idx) => (
                  <li
                    key={idx}
                    className="flex items-start gap-2 text-gray-300 bg-dark-100/50 rounded-lg p-3"
                  >
                    <span className="text-accent font-bold">{idx + 1}.</span>
                    {gancho}
                  </li>
                )) ?? null}
              </ul>
            </div>
          )}

          {/* Notas do Mestre */}
          {local?.notas_mestre && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-2">
                📝 Notas do Mestre
              </h3>
              <MarkdownRenderer content={local?.notas_mestre ?? ''} />
            </div>
          )}

          {/* Tags */}
          {(local?.tags?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {local?.tags?.map?.((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                )) ?? null}
              </div>
            </div>
          )}

          {/* Links */}
          {(local?.links?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Links
              </h3>
              <div className="space-y-2">
                {local?.links?.map?.((link, idx) => (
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

          {/* Pistas Relacionadas */}
          {(local?.pistas?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Scroll className="w-4 h-4" />
                Pistas Relacionadas
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {local?.pistas?.map?.((pista) => (
                  <RelationshipCard
                    key={pista?.id}
                    id={pista?.id ?? ''}
                    name={pista?.titulo ?? ''}
                    description={pista?.resumo}
                    type="pista"
                    onClick={() => window?.open?.(`/pistas?id=${pista?.id}`, "_blank")}
                  />
                )) ?? null}
              </div>
            </div>
          )}

          {/* NPCs Relacionados */}
          {(local?.npcs?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <User className="w-4 h-4" />
                NPCs Relacionados
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {local?.npcs?.map?.((npc) => (
                  <RelationshipCard
                    key={npc?.id}
                    id={npc?.id ?? ''}
                    name={npc?.nome ?? ''}
                    description={npc?.descricao_curta}
                    type="npc"
                    onClick={() => window?.open?.(`/npcs?id=${npc?.id}`, "_blank")}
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
              onClick={() => onEdit?.(local)}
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
                Tem certeza que deseja excluir o local "{local?.nome}"? Esta ação não pode ser desfeita.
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
                    onDelete?.(local?.id ?? '');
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
