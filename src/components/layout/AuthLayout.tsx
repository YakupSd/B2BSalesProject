import React, { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';

interface AuthLayoutProps {
  children: ReactNode;
  title: string;
  subtitle: string;
}

const AuthLayout = ({ children, title, subtitle }: AuthLayoutProps) => {
  return (
    <div className="min-h-screen flex bg-background">
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-1/2 bg-primary relative overflow-hidden flex-col justify-between p-12 text-white">
        <div className="relative z-10">
          <Link to="/" className="flex items-center gap-3">
            <div className="w-10 h-10 bg-accent rounded-xl flex items-center justify-center">
              <span className="font-display font-bold text-2xl">F</span>
            </div>
            <span className="font-display font-bold text-2xl tracking-tight">FRIMPEKS</span>
          </Link>
        </div>

        <div className="relative z-10">
          <motion.h1 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-5xl font-display font-bold leading-tight mb-6"
          >
            Endüstriyel Çözümlerde <br />
            <span className="text-accent">Hassasiyet ve Güven.</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.3 }}
            className="text-xl text-slate-400 max-w-md"
          >
            Frimpeks B2B Portalı ile siparişlerinizi yönetin, ürünlerimizi keşfedin ve işinizi büyütün.
          </motion.p>
        </div>

        <div className="relative z-10 flex items-center gap-8 text-sm text-slate-500">
          <span>© 2024 Frimpeks A.Ş.</span>
          <Link to="#" className="hover:text-white transition-colors">Gizlilik Politikası</Link>
          <Link to="#" className="hover:text-white transition-colors">Kullanım Şartları</Link>
        </div>

        {/* Decorative elements */}
        <div className="absolute top-[-10%] right-[-10%] w-[60%] h-[60%] bg-accent/10 rounded-full blur-3xl"></div>
        <div className="absolute bottom-[-20%] left-[-20%] w-[80%] h-[80%] bg-accent/5 rounded-full blur-3xl"></div>
      </div>

      {/* Right Panel - Form */}
      <div className="w-full lg:w-1/2 flex items-center justify-center p-6 sm:p-12">
        <motion.div 
          initial={{ opacity: 0, scale: 0.95 }}
          animate={{ opacity: 1, scale: 1 }}
          className="w-full max-w-md space-y-8"
        >
          <div className="text-center lg:text-left">
            <h2 className="text-3xl font-display font-bold text-primary">{title}</h2>
            <p className="mt-2 text-slate-500">{subtitle}</p>
          </div>

          <div className="bg-surface p-8 rounded-card border border-slate-200 shadow-sm">
            {children}
          </div>

          <div className="lg:hidden text-center text-sm text-slate-500">
            <span>© 2024 Frimpeks A.Ş.</span>
          </div>
        </motion.div>
      </div>
    </div>
  );
};

export { AuthLayout };
