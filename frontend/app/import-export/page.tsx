"use client";

import { useState, useRef } from "react";
import { motion } from "framer-motion";
import { Upload, Download, FileText, CheckCircle, AlertCircle, Scroll, Users, MapPin } from "lucide-react";
import { pistasApi, npcsApi, locaisApi } from "@/lib/api";
import { useToast } from "@/components/providers/toast-provider";
import AnimatedButton from "@/components/ui/animated-button";
import GlassCard from "@/components/ui/glass-card";
import FilterDropdown from "@/components/ui/filter-dropdown";

type EntityType = "pistas" | "npcs" | "locais";

const entityOptions = [
  { value: "pistas", label: "Pistas", icon: Scroll },
  { value: "npcs", label: "NPCs", icon: Users },
  { value: "locais", label: "Locais", icon: MapPin },
];

interface ImportResult {
  success: boolean;
  message: string;
  entityType: string;
  entityName?: string;
}

export default function ImportExportPage() {
  const { showToast } = useToast();
  const fileInputRef = useRef<HTMLInputElement>(null);

  const [importType, setImportType] = useState<EntityType>("pistas");
  const [exportType, setExportType] = useState<EntityType>("pistas");
  const [importing, setImporting] = useState(false);
  const [exporting, setExporting] = useState(false);
  const [importResults, setImportResults] = useState<ImportResult[]>([]);
  const [selectedFiles, setSelectedFiles] = useState<File[]>([]);

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e?.target?.files ?? []);
    const mdFiles = files?.filter?.((f) => f?.name?.endsWith?.(".md"));
    if (mdFiles?.length !== files?.length) {
      showToast?.("Apenas arquivos .md são aceitos", "warning");
    }
    setSelectedFiles(mdFiles);
    setImportResults([]);
  };

  const handleImport = async () => {
    if (!selectedFiles?.length) {
      showToast?.("Selecione pelo menos um arquivo", "error");
      return;
    }

    setImporting(true);
    const results: ImportResult[] = [];

    const importApi = {
      pistas: pistasApi.importMd,
      npcs: npcsApi.importMd,
      locais: locaisApi.importMd,
    };

    for (const file of selectedFiles ?? []) {
      try {
        const entity = await importApi?.[importType]?.(file);
        results.push({
          success: true,
          message: `Importado com sucesso`,
          entityType: importType,
          entityName: (entity as { titulo?: string; nome?: string })?.titulo ?? (entity as { nome?: string })?.nome ?? file?.name,
        });
      } catch (error) {
        console.error(`Error importing ${file?.name}:`, error);
        results.push({
          success: false,
          message: (error as Error)?.message ?? "Erro ao importar",
          entityType: importType,
          entityName: file?.name,
        });
      }
    }

    setImportResults(results);
    setImporting(false);
    setSelectedFiles([]);
    if (fileInputRef?.current) {
      fileInputRef.current.value = "";
    }

    const successCount = results?.filter?.((r) => r?.success)?.length ?? 0;
    const failCount = (results?.length ?? 0) - successCount;

    if (successCount > 0 && failCount === 0) {
      showToast?.(`${successCount} arquivo(s) importado(s) com sucesso`, "success");
    } else if (successCount > 0 && failCount > 0) {
      showToast?.(
        `${successCount} importado(s), ${failCount} com erro`,
        "warning"
      );
    } else {
      showToast?.("Erro ao importar arquivos", "error");
    }
  };

  const handleExport = async () => {
    setExporting(true);

    try {
      const exportApi = {
        pistas: pistasApi.exportAllMd,
        npcs: npcsApi.exportAllMd,
        locais: locaisApi.exportAllMd,
      };

      const blob = await exportApi?.[exportType]?.();
      const url = window?.URL?.createObjectURL?.(blob);
      const link = document?.createElement?.("a");
      link.href = url ?? '';
      link.download = `${exportType}_export.md`;
      document?.body?.appendChild?.(link);
      link?.click?.();
      document?.body?.removeChild?.(link);
      window?.URL?.revokeObjectURL?.(url ?? '');

      showToast?.(`${entityOptions?.find?.((e) => e?.value === exportType)?.label ?? exportType} exportado(s) com sucesso`, "success");
    } catch (error) {
      console.error("Error exporting:", error);
      showToast?.("Erro ao exportar", "error");
    } finally {
      setExporting(false);
    }
  };

  return (
    <div className="min-h-screen bg-dark py-8">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          className="mb-8 text-center"
        >
          <h1 className="text-3xl sm:text-4xl font-bold font-poppins mb-2">
            <span className="gradient-text">Import / Export</span>
          </h1>
          <p className="text-gray-400">
            Importe e exporte seus dados em formato Markdown
          </p>
        </motion.div>

        <div className="grid md:grid-cols-2 gap-8">
          {/* Import Section */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <GlassCard className="p-6" hoverable={false}>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-accent/20 rounded-xl">
                  <Upload className="w-6 h-6 text-accent" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white font-poppins">
                    Importar
                  </h2>
                  <p className="text-sm text-gray-400">
                    Importe arquivos .md do seu computador
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <FilterDropdown
                  label="Tipo de Entidade"
                  options={entityOptions?.map?.((e) => ({ value: e?.value ?? '', label: e?.label ?? '' })) ?? []}
                  selected={[importType]}
                  onChange={(s) => setImportType((s?.[0] ?? 'pistas') as EntityType)}
                  multiple={false}
                />

                {/* File Input */}
                <div>
                  <label className="block text-sm font-medium text-gray-300 mb-2">
                    Selecionar Arquivos
                  </label>
                  <div
                    className="border-2 border-dashed border-gray-700 rounded-xl p-6 text-center hover:border-accent/50 transition-colors cursor-pointer"
                    onClick={() => fileInputRef?.current?.click?.()}
                  >
                    <FileText className="w-10 h-10 text-gray-500 mx-auto mb-3" />
                    <p className="text-gray-400 text-sm mb-1">
                      Clique para selecionar ou arraste arquivos aqui
                    </p>
                    <p className="text-gray-500 text-xs">Apenas arquivos .md</p>
                    <input
                      ref={fileInputRef}
                      type="file"
                      accept=".md"
                      multiple
                      onChange={handleFileSelect}
                      className="hidden"
                    />
                  </div>
                </div>

                {/* Selected Files */}
                {selectedFiles?.length > 0 && (
                  <div className="bg-dark-100 rounded-lg p-3">
                    <p className="text-sm text-gray-400 mb-2">
                      {selectedFiles?.length} arquivo(s) selecionado(s):
                    </p>
                    <div className="space-y-1 max-h-32 overflow-y-auto">
                      {selectedFiles?.map?.((file, idx) => (
                        <div
                          key={idx}
                          className="flex items-center gap-2 text-sm text-gray-300"
                        >
                          <FileText className="w-4 h-4 text-accent" />
                          {file?.name}
                        </div>
                      )) ?? null}
                    </div>
                  </div>
                )}

                <AnimatedButton
                  onClick={handleImport}
                  loading={importing}
                  disabled={!selectedFiles?.length}
                  className="w-full"
                  icon={<Upload className="w-4 h-4" />}
                >
                  Importar {selectedFiles?.length > 0 ? `(${selectedFiles?.length})` : ""}
                </AnimatedButton>
              </div>

              {/* Import Results */}
              {importResults?.length > 0 && (
                <div className="mt-6 space-y-2">
                  <h3 className="text-sm font-medium text-gray-400 mb-2">
                    Resultados:
                  </h3>
                  {importResults?.map?.((result, idx) => (
                    <div
                      key={idx}
                      className={`flex items-center gap-2 p-2 rounded-lg ${
                        result?.success
                          ? "bg-green-500/10 text-green-400"
                          : "bg-red-500/10 text-red-400"
                      }`}
                    >
                      {result?.success ? (
                        <CheckCircle className="w-4 h-4 flex-shrink-0" />
                      ) : (
                        <AlertCircle className="w-4 h-4 flex-shrink-0" />
                      )}
                      <span className="text-sm truncate">
                        {result?.entityName}: {result?.message}
                      </span>
                    </div>
                  )) ?? null}
                </div>
              )}
            </GlassCard>
          </motion.div>

          {/* Export Section */}
          <motion.div
            initial={{ opacity: 0, x: 30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <GlassCard className="p-6" hoverable={false}>
              <div className="flex items-center gap-3 mb-6">
                <div className="p-3 bg-green-500/20 rounded-xl">
                  <Download className="w-6 h-6 text-green-400" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white font-poppins">
                    Exportar
                  </h2>
                  <p className="text-sm text-gray-400">
                    Exporte seus dados em formato Markdown
                  </p>
                </div>
              </div>

              <div className="space-y-4">
                <FilterDropdown
                  label="Tipo de Entidade"
                  options={entityOptions?.map?.((e) => ({ value: e?.value ?? '', label: e?.label ?? '' })) ?? []}
                  selected={[exportType]}
                  onChange={(s) => setExportType((s?.[0] ?? 'pistas') as EntityType)}
                  multiple={false}
                />

                {/* Export Preview */}
                <div className="bg-dark-100 rounded-lg p-4">
                  <div className="flex items-center gap-3">
                    {(() => {
                      const EntityIcon = entityOptions?.find?.((e) => e?.value === exportType)?.icon ?? FileText;
                      return <EntityIcon className="w-8 h-8 text-accent" />;
                    })()}
                    <div>
                      <p className="text-white font-medium">
                        {entityOptions?.find?.((e) => e?.value === exportType)?.label ?? exportType}
                      </p>
                      <p className="text-sm text-gray-400">
                        Exportar todos os registros
                      </p>
                    </div>
                  </div>
                </div>

                <AnimatedButton
                  onClick={handleExport}
                  loading={exporting}
                  variant="secondary"
                  className="w-full"
                  icon={<Download className="w-4 h-4" />}
                >
                  Exportar {entityOptions?.find?.((e) => e?.value === exportType)?.label ?? ''}
                </AnimatedButton>
              </div>

              {/* Info */}
              <div className="mt-6 p-4 bg-blue-500/10 border border-blue-500/20 rounded-lg">
                <h4 className="text-sm font-medium text-blue-400 mb-2">
                  💡 Dica
                </h4>
                <p className="text-sm text-gray-400">
                  Os arquivos exportados seguem um formato específico de Markdown
                  que pode ser importado novamente no sistema ou usado como
                  backup.
                </p>
              </div>
            </GlassCard>
          </motion.div>
        </div>

        {/* Format Info */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.3 }}
          className="mt-8"
        >
          <GlassCard className="p-6" hoverable={false}>
            <h3 className="text-lg font-bold text-white font-poppins mb-4">
              Formato de Arquivo
            </h3>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="bg-dark-100 rounded-lg p-4">
                <h4 className="text-accent font-medium mb-2 flex items-center gap-2">
                  <Scroll className="w-4 h-4" />
                  Pistas
                </h4>
                <pre className="text-xs text-gray-400 overflow-x-auto">
{`---
titulo: "Nome da Pista"
tipo_acao: investigacao
threshold: media
tags: [tag1, tag2]
---

# Resumo

Texto do resumo...`}
                </pre>
              </div>
              <div className="bg-dark-100 rounded-lg p-4">
                <h4 className="text-pink-400 font-medium mb-2 flex items-center gap-2">
                  <Users className="w-4 h-4" />
                  NPCs
                </h4>
                <pre className="text-xs text-gray-400 overflow-x-auto">
{`---
nome: "Nome do NPC"
papel: "Comerciante"
status: vivo
conhecido: true
---

# Descrição

Texto da descrição...`}
                </pre>
              </div>
              <div className="bg-dark-100 rounded-lg p-4">
                <h4 className="text-green-400 font-medium mb-2 flex items-center gap-2">
                  <MapPin className="w-4 h-4" />
                  Locais
                </h4>
                <pre className="text-xs text-gray-400 overflow-x-auto">
{`---
nome: "Nome do Local"
tipo_local: "Taverna"
tags: [urbano, social]
---

# Descrição

Texto da descrição...`}
                </pre>
              </div>
            </div>
          </GlassCard>
        </motion.div>
      </div>
    </div>
  );
}
