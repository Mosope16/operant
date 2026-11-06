"use client";

import { Button } from "@/components/ui/button";
import Link from "next/link";
import { motion } from "framer-motion";
import { LayoutDashboard, Wrench, Smartphone, BarChart3, Clock, ArrowRight, Activity } from "lucide-react";
import { LandingNavbar } from "./LandingNavbar";
import { OperantLogo } from "@/components/logo";

export default function LandingClient() {
  return (
    <div className="min-h-screen bg-background text-foreground selection:bg-emerald-500/30 overflow-x-hidden">
      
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
            <h1 className="text-5xl lg:text-7xl font-extrabold tracking-tight mb-6 leading-[1.1] text-foreground">
              Maximize Asset <br />
              Uptime & Efficiency.
            </h1>
            <p className="text-lg lg:text-xl text-muted-foreground mb-10 max-w-xl leading-relaxed">
              Streamline Maintenance, Reduce Downtime, and Optimize Operations with Operant—the intelligent CMMS.
            </p>
            
            <div className="flex flex-wrap items-center gap-4">
              <Link href="/sign-up">
                <Button size="lg" className="h-12 px-8 text-base bg-emerald-500 text-zinc-950 hover:bg-emerald-400 font-bold rounded-full shadow-[0_0_30px_rgba(16,185,129,0.4)] transition-all hover:shadow-[0_0_40px_rgba(16,185,129,0.6)]">
                  Get Started
                </Button>
              </Link>
              <a href="#features">
                <Button size="lg" variant="outline" className="h-12 px-8 text-base border-border bg-muted/30 hover:bg-muted text-foreground rounded-full backdrop-blur-sm gap-2">
                  Explore Features <ArrowRight className="w-4 h-4" />
                </Button>
              </a>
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
             <div className="absolute inset-0 bg-card border border-border rounded-xl shadow-2xl overflow-hidden flex flex-col transform rotate-[-2deg] hover:rotate-0 transition-transform duration-700 ease-out z-10">
                {/* Window header */}
                <div className="h-6 bg-background border-b border-border flex items-center px-4 gap-2">
                  <div className="w-2.5 h-2.5 rounded-full bg-muted"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-muted"></div>
                  <div className="w-2.5 h-2.5 rounded-full bg-muted"></div>
                </div>
                {/* Fake App Layout */}
                <div className="flex flex-1 p-4 gap-4 bg-background">
                   {/* Fake Sidebar */}
                   <div className="w-1/4 flex flex-col gap-3">
                     <div className="h-6 w-24 bg-muted rounded mb-4"></div>
                     {[1,2,3,4,5].map(i => <div key={i} className="h-4 w-full bg-muted/50 rounded"></div>)}
                   </div>
                   {/* Fake Main Content */}
                   <div className="w-3/4 flex flex-col gap-4">
                      {/* Fake header */}
                      <div className="flex justify-between">
                        <div className="h-6 w-32 bg-muted rounded"></div>
                        <div className="h-6 w-20 bg-emerald-500/20 rounded"></div>
                      </div>
                      {/* Fake Charts */}
                      <div className="flex gap-4">
                        <div className="w-1/2 h-32 bg-card border border-border rounded-lg flex items-center justify-center relative overflow-hidden">
                          {/* Fake ring chart */}
                          <div className="w-16 h-16 rounded-full border-4 border-border border-t-emerald-500 border-r-emerald-500"></div>
                        </div>
                        <div className="w-1/2 h-32 bg-card border border-border rounded-lg p-3 flex flex-col justify-end gap-1">
                          {/* Fake bar chart */}
                          <div className="flex items-end justify-between h-full px-2">
                             {[40,70,30,90,50,60].map((h, i) => (
                               <div key={i} className="w-3 bg-emerald-500/80 rounded-t-sm" style={{height: `${h}%`}}></div>
                             ))}
                          </div>
                        </div>
                      </div>
                      {/* Fake List */}
                      <div className="flex-1 bg-card border border-border rounded-lg p-4 flex flex-col gap-3">
                         <div className="h-3 w-1/4 bg-muted rounded"></div>
                         {[1,2].map(i => (
                           <div key={i} className="flex justify-between items-center bg-background p-2 rounded">
                              <div className="h-2 w-1/3 bg-muted rounded"></div>
                              <div className="h-2 w-8 bg-emerald-500/50 rounded"></div>
                           </div>
                         ))}
                      </div>
                   </div>
                </div>
             </div>
             
             {/* Laptop base */}
             <div className="absolute -bottom-4 -inset-x-8 h-4 bg-muted rounded-b-xl shadow-2xl z-0 transform rotate-[-2deg]"></div>
          </motion.div>
        </div>

        {/* Section Divider */}
        <div className="mt-32 text-center">
          <h2 className="text-3xl md:text-4xl font-bold mb-16 text-foreground">Transform Your Maintenance Operations</h2>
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
          {/* Preventive Maintenance */}
          <div className="rounded-2xl bg-muted border border-border p-6 hover:border-emerald-500/40 transition-colors flex flex-col group relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-10">
              <Activity className="w-24 h-24 text-emerald-500" />
            </div>
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Activity className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-foreground">Preventive Maintenance</h3>
            <p className="text-muted-foreground text-sm mb-4">Recurring cycles, automatic work order scheduling</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">Prevent Breakdowns</p>
          </div>

          {/* Work Order Management */}
          <div className="rounded-2xl bg-muted border border-border p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <LayoutDashboard className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-foreground">Work Order Management</h3>
            <p className="text-muted-foreground text-sm mb-4">Automate workflows</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">Complete Jobs Faster</p>
          </div>
          
          {/* Asset Lifecycle Tracking */}
          <div className="rounded-2xl bg-muted border border-border p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Clock className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-foreground">Asset Lifecycle Tracking</h3>
            <p className="text-muted-foreground text-sm mb-4">Monitor history</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">Optimize Performance</p>
          </div>

          {/* Inventory & Parts Control */}
          <div className="rounded-2xl bg-muted border border-border p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Wrench className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-foreground">Inventory & Parts Control</h3>
            <p className="text-muted-foreground text-sm mb-4">Real-time tracking</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">Avoid Stockouts</p>
          </div>

          {/* Mobile Access */}
          <div className="rounded-2xl bg-muted border border-border p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <Smartphone className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-foreground">Mobile Access & Team App</h3>
            <p className="text-muted-foreground text-sm mb-4">Dispatch technicians</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">Work Anywhere</p>
          </div>

          {/* Reporting & Analytics */}
          <div className="rounded-2xl bg-muted border border-border p-6 hover:border-emerald-500/40 transition-colors flex flex-col">
            <div className="h-10 w-10 rounded-lg bg-emerald-500/10 flex items-center justify-center mb-4 border border-emerald-500/20">
              <BarChart3 className="w-5 h-5 text-emerald-400" />
            </div>
            <h3 className="text-xl font-bold mb-2 text-foreground">Reporting & Analytics</h3>
            <p className="text-muted-foreground text-sm mb-4">Custom dashboards</p>
            <p className="text-emerald-400 text-sm font-semibold mt-auto">Data-Driven Decisions</p>
          </div>

        </motion.div>
      </main>
      
      {/* Footer */}
      <footer className="border-t border-border/50 py-12 mt-12 text-center text-muted-foreground text-sm max-w-[1400px] mx-auto px-6 flex flex-col md:flex-row justify-between items-center gap-4 relative z-10">
        <div className="flex items-center gap-2">
           <OperantLogo className="w-6 h-6" />
           <span className="font-semibold text-foreground/80 tracking-tight">Operant</span>
        </div>
        <p>Copyright &copy; {new Date().getFullYear()} Operant. All rights reserved.</p>
        <div className="flex gap-4 items-center">
           <a
             href="https://github.com/Mosope16/operant"
             target="_blank"
             rel="noopener noreferrer"
             aria-label="GitHub Repository"
             className="w-9 h-9 rounded-full bg-muted/60 hover:bg-muted flex items-center justify-center text-muted-foreground hover:text-foreground transition-colors"
           >
             <svg className="w-4 h-4 fill-current" viewBox="0 0 24 24" aria-hidden="true">
               <path fillRule="evenodd" clipRule="evenodd" d="M12 2C6.477 2 2 6.484 2 12.017c0 4.425 2.865 8.18 6.839 9.504.5.092.682-.217.682-.483 0-.237-.008-.868-.013-1.703-2.782.605-3.369-1.343-3.369-1.343-.454-1.158-1.11-1.466-1.11-1.466-.908-.62.069-.608.069-.608 1.003.07 1.53 1.032 1.53 1.032.892 1.53 2.341 1.088 2.91.832.092-.647.35-1.088.636-1.338-2.22-.253-4.555-1.113-4.555-4.951 0-1.093.39-1.988 1.029-2.688-.103-.253-.446-1.272.098-2.65 0 0 .84-.27 2.75 1.026A9.564 9.564 0 0112 6.844c.85.004 1.705.115 2.504.337 1.909-1.296 2.747-1.027 2.747-1.027.546 1.379.202 2.398.1 2.651.64.7 1.028 1.595 1.028 2.688 0 3.848-2.339 4.695-4.566 4.943.359.309.678.92.678 1.855 0 1.338-.012 2.419-.012 2.747 0 .268.18.58.688.482A10.019 10.019 0 0022 12.017C22 6.484 17.522 2 12 2z" />
             </svg>
           </a>
        </div>
      </footer>
    </div>
  );
}
