import React from 'react';
import { Briefcase, ShieldCheck, BarChart3, Users } from 'lucide-react';

export default function AuthLayout({ children, title, subtitle }) {
  return (
    <div className="flex min-h-screen bg-slate-50">
      <div className="hidden w-[44%] flex-col justify-between bg-navy-800 p-10 text-white lg:flex">
        <div className="flex items-center gap-2.5">
          <div className="flex h-9 w-9 items-center justify-center rounded-lg bg-indigo-600 font-bold text-white">
            HF
          </div>
          <div>
            <p className="text-lg font-bold tracking-tight">HireFlow</p>
            <p className="text-xs text-slate-400">Smart Recruitment & ATS</p>
          </div>
        </div>

        <div className="space-y-6">
          <h1 className="text-3xl font-bold leading-tight tracking-tight">
            Centralized hiring workflows built for modern teams.
          </h1>
          <p className="text-sm leading-relaxed text-slate-300">
            Manage requisitions, candidates, Kanban application pipelines, interviews, and hiring analytics from a single role-based workspace.
          </p>
          <div className="space-y-3 pt-2 text-sm text-slate-300">
            <div className="flex items-center gap-3">
              <Briefcase className="h-4 w-4 text-indigo-400" />
              <span>End-to-end job lifecycle & duplicate application guard</span>
            </div>
            <div className="flex items-center gap-3">
              <Users className="h-4 w-4 text-indigo-400" />
              <span>Dedicated Admin, Recruiter, and Candidate portals</span>
            </div>
            <div className="flex items-center gap-3">
              <BarChart3 className="h-4 w-4 text-indigo-400" />
              <span>Live MongoDB dashboard KPIs & CSV exports</span>
            </div>
            <div className="flex items-center gap-3">
              <ShieldCheck className="h-4 w-4 text-indigo-400" />
              <span>JWT authentication, bcrypt hashing & RBAC security</span>
            </div>
          </div>
        </div>

        <p className="text-xs text-slate-500">
          © {new Date().getFullYear()} HireFlow ATS • Built by Sushant Sonawane
        </p>
      </div>

      <div className="flex flex-1 flex-col items-center justify-center px-6 py-12">
        <div className="w-full max-w-md">
          <div className="mb-8 flex items-center gap-2 lg:hidden">
            <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-indigo-600 text-sm font-bold text-white">HF</div>
            <span className="text-lg font-bold text-slate-900">HireFlow</span>
          </div>
          <h2 className="text-2xl font-bold tracking-tight text-slate-900">{title}</h2>
          <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </div>
    </div>
  );
}
