"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";
import { LayoutDashboard, Wrench, Smartphone, BarChart3, Clock, Play, Activity } from "lucide-react";
import { LandingNavbar } from "./LandingNavbar";
import { OperantLogo } from "@/components/logo";

export default function LandingClient() {
  return (
    <div className="min-h-screen bg-[#0a0f12] text-slate-50 selection:bg-emerald-500/30 overflow-x-hidden">
      
      {/* Background glow effects */}
      <div className="absolute top-0 left-1/2 -translate-x-1/2 w-[1000px] h-[500px] bg-emerald-600/20 rounded-full blur-[120px] pointer-events-none -z-10"></div>
      
      {/* Navbar */}
      <LandingNavbar />

      {/* Hero Section */}
      <main className="max-w-[1400px] mx-auto px-6 pt-16 pb-20 relative z-10">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          
          {/* Left Text Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.6 }}
            className="max-w-2xl"
          >
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1] text-white">
              Maximize Asset <br />
              Uptime & Efficiency.
            </h1>
            <p className="text-lg lg:text-xl text-slate-400 mb-10 max-w-xl leading-relaxed">
              Streamline Maintenance, Reduce Downtime, and Optimize Operations with Operant—the intelligent CMMS.
            </p>
            
            <div className="flex items-center gap-4">
              <Link href="/sign-up">
                <Button size="lg" className="h-12 px-8 text-base bg-emerald-500 text-[#0a0f12] hover:bg-emerald-400 font-bold rounded-full shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all hover:shadow-[0_0_40px_rgba(16,185,129,0.6)]">
                  Get Started
                </Button>
              </Link>
              <Button size="lg" variant="outline" className="h-12 px-8 text-base border-slate-700 bg-slate-800/30 hover:bg-slate-800 text-white rounded-full backdrop-blur-sm gap-2">
                <Play className="w-4 h-4 fill-current" /> Watch Video
              </Button>
            </div>
          </motion.div>

          {/* Right Abstract Dashboard Mockup */}
          <motion.div
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.8, delay: 0.2 }}
            className="relative w-full aspect-[4/3] max-w-3xl hidden lg:block perspective-1000"
          >
             {/* Glowing lines behind laptop */}
             <div className="absolute inset-0 bg-emerald-500/5 rotate-45 scale-150 blur-3xl rounded-full"></div>
             
             {/* Fake Laptop Frame */}
             <div className="absolute inset-0 bg-slate-900 border border-slate-800 rounded-xl shadow-2xl overflow-hidden flex flex-col transform rotate-[-2deg] hover:rotate-0 transition-transform duration-700 ease-out z-10">
                {/* Window header */}
                <div className="h-6 bg-slate-950 border-b border-slate-800 flex items-center px-4 gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-slate-800"></div>
                </div>
                {/* Fake App Layout */}
                <div className="flex flex-1 p-4 gap-4 bg-[#0a0f12]">
                   {/* Fake Sidebar */}
                   <div className="w-1/4 flex flex-col gap-3">
                     <div className="h-6 w-24 bg-slate-800 rounded mb-4"></div>
                     {[1,2,3,4,5].map(i => <div key={i} className="h-4 w-full bg-slate-800/50 rounded"></div>)}
                   </div>
                   {/* Fake Main Content */}
                   <div className="w-3/4 flex flex-col gap-4">
                      {/* Fake header */}
                      <div className="flex justify-between">
                        <div className="h-6 w-32 bg-slate-800 rounded"></div>
                        <div className="h-6 w-20 bg-emerald-500/20 rounded"></div>
                      </div>
                      {/* Fake Charts */}
                      <div className="flex gap-4">
                        <div className="w-1/2 h-32 bg-slate-900 border border-slate-800 rounded-lg flex items-center justify-center relative overflow-hidden">
                          {/* Fake ring chart */}
                          <div className="w-16 h-16 rounded-full border-4 border-slate-800 border-t-emerald-500 border-r-emerald-500"></div>
                        </div>
                        <div className="w-1/2 h-32 bg-slate-900 border border-slate-800 rounded-lg p-3 flex flex-col justify-end gap-1">
                          {/* Fake bar chart */}
                          <div className="flex items-end justify-between h-full px-2">
                             {[40,70,30,90,50,60].map((h, i) => (
                               <div key={i} className="w-3 bg-emerald-500/80 rounded-t-sm" style={{height: `${h}%`}}></div>
                             ))}
                          </div>
                        </div>
                      </div>
                      {/* Fake List */}
                      <div className="flex-1 bg-slate-900 border border-slate-800 rounded-lg p-4 flex flex-col gap-3">
                         <div className="h-3 w-1/4 bg-slate-800 rounded"></div>
                         {[1,2].map(i => (
                           <div key={i} className="flex justify-between items-center bg-slate-950 p-2 rounded">
                              <div className="h-2 w-1/3 bg-slate-800 rounded"></div>
                              <div className="h-2 w-8 bg-emerald-500/50 rounded"></div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
             
             {/* Laptop base */}
             <div className="absolute -bottom-4 -inset-x-8 h-4 bg-slate-800 rounded-b-xl shadow-2xl z-0 transform rotate-[-2deg]"></div>
          </motion.div>
        </div>

        {/* Section Divider */}
        <div className="mt-32 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-16 text-white">Transform Your Maintenance Operations</h2>
        </div>

        {/* Feature Bento Grid */}
        <motion.div 
          id="features"
          initial={{ opacity: 0, y: 40 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.7 }}
          className="w-full grid grid-cols-1 md:grid-cols-3 gap-6 text-left"
        >
          {/* Predictive Maintenance */}
          <div className="rounded-2xl bg-[#11171d] border border-slate-800 p-6 hover:border-emerald-500/40 transition-colors flex flex-col group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Activity className="w-24 h-24 text-emerald-500" />
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Predictive Maintenance</h3>
            <p className="text-slate-400 text-sm mb-4">AI-powered insights, vibration analysis</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">'Reduce Failures'</p>
          </div>

          {/* Work Order Management */}
          <div className="rounded-2xl bg-[#11171d] border border-slate-800 p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <LayoutDashboard className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Work Order Management</h3>
            <p className="text-slate-400 text-sm mb-4">Automate workflows</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">'Complete Jobs Faster'</p>
          </div>
          
          {/* Asset Lifecycle Tracking */}
          <div className="rounded-2xl bg-[#11171d] border border-slate-800 p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Clock className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Asset Lifecycle Tracking</h3>
            <p className="text-slate-400 text-sm mb-4">Monitor history</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">'Optimize Performance'</p>
          </div>

          {/* Inventory & Parts Control */}
          <div className="rounded-2xl bg-[#11171d] border border-slate-800 p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Wrench className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Inventory & Parts Control</h3>
            <p className="text-slate-400 text-sm mb-4">Real-time tracking</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">'Avoid Stockouts'</p>
          </div>

          {/* Mobile Access */}
          <div className="rounded-2xl bg-[#11171d] border border-slate-800 p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Smartphone className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Mobile Access & Team App</h3>
            <p className="text-slate-400 text-sm mb-4">Dispatch technicians</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">'Work Anywhere'</p>
          </div>

          {/* Reporting & Analytics */}
          <div className="rounded-2xl bg-[#11171d] border border-slate-800 p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-white">Reporting & Analytics</h3>
            <p className="text-slate-400 text-sm mb-4">Custom dashboards</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">'Data-Driven Decisions'</p>
          </div>

        </motion.div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-slate-800/50 py-12 mt-12 text-center text-slate-500 text-sm max-w-[1400px] mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
        <div className="flex items-center gap-2">
           <OperantLogo className="w-6 h-6" />
           <span className="font-semibold text-slate-300 tracking-tight">Operant</span>
        </div>
        <p>Copyright &copy; {new Date().getFullYear()} Operant.</p>
        <div className="flex gap-4">
           {/* Social links placeholders */}
           <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 cursor-pointer transition-colors"></div>
           <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 cursor-pointer transition-colors"></div>
           <div className="w-8 h-8 rounded-full bg-slate-800 flex items-center justify-center hover:bg-slate-700 cursor-pointer transition-colors"></div>
        </div>
      </footer>
    </div>
  );
}
