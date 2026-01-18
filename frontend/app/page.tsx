"use client";

import { motion } from "framer-motion";
import { Scroll, Users, MapPin, FileUp, Sparkles } from "lucide-react";
import Link from "next/link";
import AnimatedButton from "@/components/ui/animated-button";

const features = [
  {
    title: "Pistas",
    description: "Gerencie todas as pistas da sua campanha com filtros por tipo de ação e dificuldade.",
    icon: Scroll,
    href: "/pistas",
    color: "from-blue-500 to-cyan-500",
  },
  {
    title: "NPCs",
    description: "Crie e organize personagens não-jogadores com seus relacionamentos e histórias.",
    icon: Users,
    href: "/npcs",
    color: "from-pink-500 to-rose-500",
  },
  {
    title: "Locais",
    description: "Mapeie todos os locais importantes da sua campanha com detalhes e ganchos narrativos.",
    icon: MapPin,
    href: "/locais",
    color: "from-green-500 to-emerald-500",
  },
  {
    title: "Import/Export",
    description: "Importe e exporte seus dados em formato Markdown para backup ou compartilhamento.",
    icon: FileUp,
    href: "/import-export",
    color: "from-purple-500 to-violet-500",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.1 },
  },
};

const itemVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0 },
};

export default function HomePage() {
  return (
    <div className="min-h-screen bg-dark">
      {/* Hero Section */}
      <section className="relative min-h-[60vh] flex items-center justify-center overflow-hidden">
        {/* Background Decoration */}
        <div className="absolute inset-0 overflow-hidden">
          <motion.div
            animate={{
              scale: [1, 1.2, 1],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: 8,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute top-1/4 left-1/4 w-96 h-96 bg-accent/20 rounded-full blur-3xl"
          />
          <motion.div
            animate={{
              scale: [1.2, 1, 1.2],
              opacity: [0.1, 0.2, 0.1],
            }}
            transition={{
              duration: 10,
              repeat: Infinity,
              ease: "easeInOut",
            }}
            className="absolute bottom-1/4 right-1/4 w-96 h-96 bg-purple-500/20 rounded-full blur-3xl"
          />
        </div>

        <div className="relative z-10 max-w-4xl mx-auto px-4 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6 }}
          >
            <div className="flex items-center justify-center gap-2 mb-6">
              <Sparkles className="w-6 h-6 text-accent" />
              <span className="text-accent font-space text-sm tracking-wider uppercase">
                Sistema de Gerenciamento
              </span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold font-poppins mb-6">
              <span className="gradient-text">RPG Campaign</span>
              <br />
              <span className="text-white">Manager</span>
            </h1>
            <p className="text-lg sm:text-xl text-gray-400 max-w-2xl mx-auto mb-8">
              Organize pistas, NPCs e locais da sua campanha de RPG em um só lugar.
              Interface intuitiva com visual moderno e elegante.
            </p>
            <div className="flex gap-4 justify-center">
              <Link href="/pistas">
                <AnimatedButton variant="primary" size="lg" icon={<Scroll className="w-5 h-5" />}>
                  Explorar Pistas
                </AnimatedButton>
              </Link>
              <Link href="/npcs">
                <AnimatedButton variant="outline" size="lg" icon={<Users className="w-5 h-5" />}>
                  Ver NPCs
                </AnimatedButton>
              </Link>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Features Section */}
      <section className="py-24 relative">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            className="text-center mb-16"
          >
            <h2 className="text-3xl sm:text-4xl font-bold font-poppins mb-4">
              <span className="gradient-text">Recursos</span>
            </h2>
            <div className="w-20 h-1 bg-accent rounded-full mx-auto mb-4" />
            <p className="text-gray-400 max-w-2xl mx-auto">
              Tudo que você precisa para gerenciar sua campanha de forma organizada e eficiente.
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid md:grid-cols-2 lg:grid-cols-4 gap-6"
          >
            {features?.map?.((feature) => {
              const Icon = feature?.icon;
              return (
                <motion.div key={feature?.title} variants={itemVariants}>
                  <Link href={feature?.href ?? '#'}>
                    <motion.div
                      whileHover={{ scale: 1.02, y: -5 }}
                      className="glass-card rounded-2xl p-6 hover-glow h-full cursor-pointer group"
                    >
                      <div
                        className={`w-12 h-12 rounded-xl flex items-center justify-center mb-4 bg-gradient-to-br ${feature?.color ?? 'from-accent to-accent-light'}`}
                      >
                        {Icon && <Icon className="w-6 h-6 text-white" />}
                      </div>
                      <h3 className="text-xl font-bold text-white font-poppins mb-2 group-hover:text-accent transition-colors">
                        {feature?.title}
                      </h3>
                      <p className="text-gray-400 text-sm">
                        {feature?.description}
                      </p>
                    </motion.div>
                  </Link>
                </motion.div>
              );
            }) ?? null}
          </motion.div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-8 border-t border-gray-800">
        <div className="max-w-6xl mx-auto px-4 text-center">
          <p className="text-gray-500 text-sm">
            RPG Campaign Manager · Gerencie suas campanhas com estilo
          </p>
        </div>
      </footer>
    </div>
  );
}
