"use client";

import { useEffect, useRef, useState } from "react";
import { Search, Shield } from "lucide-react";

interface TeamSuggestion {
  name: string;
  league?: string;
  logo?: string;
}

interface TeamAutocompleteProps {
  label: string;
  placeholder: string;
  value: string;
  logo?: string;
  onChange: (name: string, logo?: string) => void;
}

export function TeamAutocomplete({
  label,
  placeholder,
  value,
  logo,
  onChange,
}: TeamAutocompleteProps) {
  const [suggestions, setSuggestions] = useState<TeamSuggestion[]>([]);
  const [isOpen, setIsOpen] = useState(false);
  const [loading, setLoading] = useState(false);
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target as Node)) {
        setIsOpen(false);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  useEffect(() => {
    const timer = setTimeout(async () => {
      if (!isOpen) return;
      setLoading(true);
      try {
        const res = await fetch(`/api/teams?q=${encodeURIComponent(value)}`);
        if (res.ok) {
          const data = await res.json();
          setSuggestions(data.teams || []);
        }
      } catch {
        // Ignore network autocomplete glitches
      } finally {
        setLoading(false);
      }
    }, 250);

    return () => clearTimeout(timer);
  }, [value, isOpen]);

  return (
    <div ref={wrapperRef} className="relative w-full">
      <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400 mb-2">
        {label}
      </label>
      <div className="relative flex items-center">
        <div className="absolute left-3.5 flex items-center justify-center w-6 h-6">
          {logo ? (
            // eslint-disable-next-line @next/next/no-img-element
            <img
              src={logo}
              alt={value}
              className="w-6 h-6 object-contain rounded-sm"
            />
          ) : (
            <Search className="w-4 h-4 text-slate-400" />
          )}
        </div>
        <input
          type="text"
          value={value}
          onFocus={() => setIsOpen(true)}
          onChange={(e) => {
            onChange(e.target.value, undefined);
            setIsOpen(true);
          }}
          placeholder={placeholder}
          className="w-full pl-12 pr-4 py-3.5 rounded-xl glass-input text-slate-900 dark:text-white placeholder-slate-400 dark:placeholder-slate-500 font-medium"
          required
        />
      </div>

      {isOpen && suggestions.length > 0 && (
        <div className="absolute z-30 w-full mt-2 rounded-xl glass-card overflow-hidden divide-y divide-slate-200/50 dark:divide-slate-800/80 max-h-64 overflow-y-auto">
          {loading && (
            <div className="px-4 py-2 text-xs text-slate-400">
              Searching teams...
            </div>
          )}
          {suggestions.map((team, idx) => (
            <button
              key={`${team.name}-${idx}`}
              type="button"
              onClick={() => {
                onChange(team.name, team.logo);
                setIsOpen(false);
              }}
              className="w-full px-4 py-2.5 flex items-center gap-3 hover:bg-indigo-500/10 transition-colors text-left"
            >
              {team.logo ? (
                // eslint-disable-next-line @next/next/no-img-element
                <img
                  src={team.logo}
                  alt={team.name}
                  className="w-6 h-6 object-contain"
                />
              ) : (
                <Shield className="w-5 h-5 text-slate-400 shrink-0" />
              )}
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">
                  {team.name}
                </p>
                {team.league && (
                  <p className="text-xs text-slate-500 dark:text-slate-400 truncate">
                    {team.league}
                  </p>
                )}
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}