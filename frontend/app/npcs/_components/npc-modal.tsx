"use client";

import { useState } from "react";
import { motion, AnimatePresence } from "framer-motion";
import { Edit, Trash2, ExternalLink, Scroll, MapPin, Link as LinkIcon, Heart, Skull, HelpCircle, Star, CheckCircle, Users } from "lucide-react";
import { NPC } from "@/lib/types";
import Modal from "@/components/ui/modal";
import AnimatedButton from "@/components/ui/animated-button";
import Tag, { getStatusStyle } from "@/components/ui/tag";
import ImageGallery from "@/components/ui/image-gallery";
import MarkdownRenderer from "@/components/ui/markdown-renderer";
import RelationshipCard from "@/components/ui/relationship-card";

interface NPCModalProps {
  npc: NPC | null;
  isOpen: boolean;
  onClose: () => void;
  onEdit: (npc: NPC) => void;
  onDelete: (id: string) => void;
}

const statusLabels: Record<string, string> = {
  vivo: "Vivo",
  morto: "Morto",
  desconhecido: "Desconhecido",
};

const statusIcons: Record<string, React.ReactNode> = {
  vivo: <Heart className="w-4 h-4" />,
  morto: <Skull className="w-4 h-4" />,
  desconhecido: <HelpCircle className="w-4 h-4" />,
};

export default function NPCModal({
  npc,
  isOpen,
  onClose,
  onEdit,
  onDelete,
}: NPCModalProps) {
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

  if (!npc) return null;

  const images = npc?.imagens ?? [];

  return (
    <Modal isOpen={isOpen} onClose={onClose} size="xl">
      <div className="max-h-[85vh] overflow-y-auto">
        {/* Header with Image */}
        <div className="relative">
          {images?.length > 0 && (
            <ImageGallery images={images} className="rounded-t-2xl" />
          )}
          <div className="p-6 border-b border-gray-700/50">
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-2xl font-bold font-poppins">
                  <span className="gradient-text">{npc?.nome}</span>
                </h2>
                {npc?.papel && (
                  <p className="text-accent-light mt-1">{npc?.papel}</p>
                )}
              </div>
              {npc?.status && (
                <span
                  className={`flex items-center gap-2 px-3 py-1.5 text-sm font-space rounded-full border ${getStatusStyle(npc?.status ?? '')}`}
                >
                  {statusIcons?.[npc?.status ?? '']}
                  {statusLabels?.[npc?.status ?? ''] ?? npc?.status}
                </span>
              )}
            </div>

            {/* Badges */}
            <div className="flex gap-2 mt-3">
              {npc?.conhecido && (
                <span className="flex items-center gap-1.5 px-3 py-1 bg-blue-500/10 text-blue-400 text-sm rounded-full border border-blue-500/20">
                  <CheckCircle className="w-4 h-4" />
                  Conhecido
                </span>
              )}
              {npc?.importante && (
                <span className="flex items-center gap-1.5 px-3 py-1 bg-amber-500/10 text-amber-400 text-sm rounded-full border border-amber-500/20">
                  <Star className="w-4 h-4" />
                  Importante
                </span>
              )}
              {npc?.idade_aparente && (
                <span className="px-3 py-1 bg-gray-500/10 text-gray-400 text-sm rounded-full border border-gray-500/20">
                  ~{npc?.idade_aparente} anos
                </span>
              )}
            </div>
          </div>
        </div>

        {/* Content */}
        <div className="p-6 space-y-6">
          {/* Descrição Curta */}
          {npc?.descricao_curta && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Descrição
              </h3>
              <p className="text-gray-300">{npc?.descricao_curta}</p>
            </div>
          )}

          {/* Aparência */}
          {npc?.aparencia && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Aparência
              </h3>
              <div className="bg-dark-100/50 rounded-lg p-4">
                <MarkdownRenderer content={npc?.aparencia ?? ''} />
              </div>
            </div>
          )}

          {/* Personalidade, Motivações, Segredos */}
          <div className="grid md:grid-cols-3 gap-4">
            {npc?.personalidade && (
              <div className="bg-dark-100/50 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-purple-400 mb-2">
                  🎭 Personalidade
                </h3>
                <p className="text-gray-300 text-sm">{npc?.personalidade}</p>
              </div>
            )}
            {npc?.motivacoes && (
              <div className="bg-dark-100/50 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-green-400 mb-2">
                  🎯 Motivações
                </h3>
                <p className="text-gray-300 text-sm">{npc?.motivacoes}</p>
              </div>
            )}
            {npc?.segredos && (
              <div className="bg-red-500/10 border border-red-500/20 rounded-lg p-4">
                <h3 className="text-sm font-semibold text-red-400 mb-2">
                  🤫 Segredos
                </h3>
                <p className="text-gray-300 text-sm">{npc?.segredos}</p>
              </div>
            )}
          </div>

          {/* Notas do Mestre */}
          {npc?.notas_mestre && (
            <div className="bg-amber-500/10 border border-amber-500/20 rounded-lg p-4">
              <h3 className="text-sm font-semibold text-amber-400 uppercase tracking-wider mb-2">
                📝 Notas do Mestre
              </h3>
              <MarkdownRenderer content={npc?.notas_mestre ?? ''} />
            </div>
          )}

          {/* Tags */}
          {(npc?.tags?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Tags
              </h3>
              <div className="flex flex-wrap gap-2">
                {npc?.tags?.map?.((tag) => (
                  <Tag key={tag}>{tag}</Tag>
                )) ?? null}
              </div>
            </div>
          )}

          {/* Links */}
          {(npc?.links?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-2">
                Links
              </h3>
              <div className="space-y-2">
                {npc?.links?.map?.((link, idx) => (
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

          {/* Relações com outros NPCs */}
          {(npc?.relacoes?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Users className="w-4 h-4" />
                Relações com outros NPCs
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {npc?.relacoes?.map?.((relacao) => (
                  <RelationshipCard
                    key={relacao?.id}
                    id={relacao?.npc_destino?.id ?? ''}
                    name={relacao?.npc_destino?.nome ?? 'NPC'}
                    description={relacao?.tipo_relacao}
                    type="npc"
                    extra={relacao?.sentimento}
                    onClick={() =>
                      window?.open?.(`/npcs?id=${relacao?.npc_destino_id}`, "_blank")
                    }
                  />
                )) ?? null}
              </div>
            </div>
          )}

          {/* Pistas Relacionadas */}
          {(npc?.pistas?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <Scroll className="w-4 h-4" />
                Pistas Relacionadas
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {npc?.pistas?.map?.((pista) => (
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

          {/* Locais Relacionados */}
          {(npc?.locais?.length ?? 0) > 0 && (
            <div>
              <h3 className="text-sm font-semibold text-gray-400 uppercase tracking-wider mb-3 flex items-center gap-2">
                <MapPin className="w-4 h-4" />
                Locais Relacionados
              </h3>
              <div className="grid grid-cols-2 gap-3">
                {npc?.locais?.map?.((local) => (
                  <RelationshipCard
                    key={local?.id}
                    id={local?.id ?? ''}
                    name={local?.nome ?? ''}
                    description={local?.descricao_curta}
                    type="local"
                    onClick={() => window?.open?.(`/locais?id=${local?.id}`, "_blank")}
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
              onClick={() => onEdit?.(npc)}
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
                Tem certeza que deseja excluir o NPC "{npc?.nome}"? Esta ação não pode ser desfeita.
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
                    onDelete?.(npc?.id ?? '');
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
