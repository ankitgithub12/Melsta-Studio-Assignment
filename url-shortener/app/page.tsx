"use html"
"use client";

import React, { useState, useEffect } from "react";
import {
  Link2,
  Calendar,
  Copy,
  Check,
  BarChart3,
  Search,
  Globe,
  Laptop,
  Smartphone,
  Sparkles,
  ExternalLink,
  Loader2,
  Trash2,
  RefreshCw,
  Plus,
  ArrowRight,
  TrendingUp,
} from "lucide-react";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  Cell,
  Legend,
} from "recharts";

interface ShortUrl {
  id: string;
  originalUrl: string;
  shortCode: string;
  title: string;
  shortUrl: string;
  clicksCount: number;
  createdAt: string;
}

interface ClickLog {
  id: string;
  timestamp: string;
  browser: string;
  device: string;
  referer: string;
  ip: string;
}

interface AnalyticsData {
  url: {
    id: string;
    originalUrl: string;
    shortCode: string;
    title: string;
    shortUrl: string;
    createdAt: string;
  };
  analytics: {
    totalClicks: number;
    recentClicks: ClickLog[];
    clicksOverTime: { date: string; clicks: number }[];
    referrerStats: { name: string; count: number }[];
    deviceStats: { name: string; count: number }[];
    browserStats: { name: string; count: number }[];
  };
}

const COLORS = ["#6366f1", "#ec4899", "#38bdf8", "#34d399", "#f59e0b", "#a855f7"];

export default function Dashboard() {
  const [urls, setUrls] = useState<ShortUrl[]>([]);
  const [selectedUrlId, setSelectedUrlId] = useState<string | null>(null);
  const [analyticsData, setAnalyticsData] = useState<AnalyticsData | null>(null);
  
  // Input form states
  const [longUrl, setLongUrl] = useState("");
  const [customCode, setCustomCode] = useState("");
  const [showCustomInput, setShowCustomInput] = useState(false);
  
  // UI states
  const [searchQuery, setSearchQuery] = useState("");
  const [loadingUrls, setLoadingUrls] = useState(false);
  const [loadingShorten, setLoadingShorten] = useState(false);
  const [loadingAnalytics, setLoadingAnalytics] = useState(false);
  
  // Feedback states
  const [shortenError, setShortenError] = useState<string | null>(null);
  const [shortenSuccess, setShortenSuccess] = useState<ShortUrl | null>(null);
  const [copiedId, setCopiedId] = useState<string | null>(null);
  const [copiedSelected, setCopiedSelected] = useState(false);

  // SSR Hydration fix for Recharts
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
    fetchUrls();
  }, []);

  const fetchUrls = async () => {
    setLoadingUrls(true);
    try {
      const res = await fetch("/api/urls");
      if (res.ok) {
        const data = await res.json();
        setUrls(data.urls);
        // Automatically select the first URL if available and none selected yet
        if (data.urls.length > 0 && !selectedUrlId) {
          handleSelectUrl(data.urls[0].id);
        }
      }
    } catch (err) {
      console.error("Error fetching URLs:", err);
    } finally {
      setLoadingUrls(false);
    }
  };

  const handleSelectUrl = async (id: string) => {
    setSelectedUrlId(id);
    setLoadingAnalytics(true);
    try {
      const res = await fetch(`/api/urls/${id}`);
      if (res.ok) {
        const data = await res.json();
        setAnalyticsData(data);
      }
    } catch (err) {
      console.error("Error fetching URL analytics:", err);
    } finally {
      setLoadingAnalytics(false);
    }
  };

  const handleShorten = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!longUrl) return;

    setLoadingShorten(true);
    setShortenError(null);
    setShortenSuccess(null);

    try {
      const res = await fetch("/api/shorten", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ originalUrl: longUrl, customCode }),
      });

      const data = await res.json();
      if (!res.ok) {
        setShortenError(data.error || "Something went wrong");
      } else {
        setShortenSuccess(data.url);
        setLongUrl("");
        setCustomCode("");
        setShowCustomInput(false);
        // Refresh the list
        await fetchUrls();
        // Select newly created URL
        handleSelectUrl(data.url.id);
      }
    } catch (err) {
      setShortenError("Failed to reach server. Please try again.");
    } finally {
      setLoadingShorten(false);
    }
  };

  const handleCopy = (text: string, id: string, isSelectedField = false) => {
    navigator.clipboard.writeText(text);
    if (isSelectedField) {
      setCopiedSelected(true);
      setTimeout(() => setCopiedSelected(false), 2000);
    } else {
      setCopiedId(id);
      setTimeout(() => setCopiedId(null), 2000);
    }
  };

  const filteredUrls = urls.filter((url) => {
    const term = searchQuery.toLowerCase();
    return (
      url.title.toLowerCase().includes(term) ||
      url.originalUrl.toLowerCase().includes(term) ||
      url.shortCode.toLowerCase().includes(term)
    );
  });

  return (
    <div className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col gap-8">
      {/* Header */}
      <header className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 pb-6 border-b border-slate-200/60">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="p-2 rounded-xl bg-indigo-600 text-white flex items-center justify-center shadow-lg shadow-indigo-600/20">
              <Link2 className="h-6 w-6" />
            </span>
            <h1 className="text-3xl font-extrabold tracking-tight text-slate-900">
              Slick<span className="text-indigo-600">Link</span>
            </h1>
            <span className="ml-2 px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-600 border border-indigo-100">
              Premium
            </span>
          </div>
          <p className="text-sm text-slate-500 font-medium">
            Shorten URLs, customize aliases, and monitor visitor traffic in real time.
          </p>
        </div>
        <div className="flex items-center gap-3">
          <button
            onClick={fetchUrls}
            className="p-2.5 rounded-xl border border-slate-200 bg-white text-slate-600 hover:text-indigo-600 hover:border-indigo-100 shadow-sm hover:shadow transition-all flex items-center justify-center gap-1.5 text-sm font-semibold"
          >
            <RefreshCw className={`h-4 w-4 ${loadingUrls ? "animate-spin" : ""}`} />
            Refresh
          </button>
        </div>
      </header>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left Area - Shortener Form & List (5 Cols) */}
        <div className="lg:col-span-5 flex flex-col gap-8">
          {/* Shorten Box */}
          <div className="glass-panel p-6 rounded-3xl relative overflow-hidden">
            <div className="absolute top-0 right-0 p-4 opacity-5 pointer-events-none">
              <Sparkles className="h-24 w-24 text-indigo-600" />
            </div>

            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-500" />
              Shorten a Link
            </h2>

            <form onSubmit={handleShorten} className="flex flex-col gap-4">
              <div className="flex flex-col gap-1.5">
                <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                  Destination URL
                </label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 pl-3.5 flex items-center pointer-events-none text-slate-400">
                    <Link2 className="h-5 w-5" />
                  </span>
                  <input
                    type="text"
                    required
                    placeholder="https://example.com/very/long/destination/url"
                    value={longUrl}
                    onChange={(e) => setLongUrl(e.target.value)}
                    className="w-full pl-11 pr-4 py-3 rounded-2xl border border-slate-200/80 bg-white/50 focus:bg-white text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-sm font-medium shadow-inner"
                  />
                </div>
              </div>

              {/* Custom Alias Button / Input */}
              {!showCustomInput ? (
                <button
                  type="button"
                  onClick={() => setShowCustomInput(true)}
                  className="self-start text-xs font-bold text-indigo-600 hover:text-indigo-700 flex items-center gap-1 transition-colors py-1"
                >
                  <Plus className="h-3.5 w-3.5" />
                  Add Custom Alias
                </button>
              ) : (
                <div className="flex flex-col gap-1.5 animate-fadeIn">
                  <div className="flex justify-between items-center">
                    <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">
                      Custom Alias (Optional)
                    </label>
                    <button
                      type="button"
                      onClick={() => {
                        setShowCustomInput(false);
                        setCustomCode("");
                      }}
                      className="text-xs text-slate-400 hover:text-slate-600 font-semibold"
                    >
                      Cancel
                    </button>
                  </div>
                  <div className="flex rounded-2xl overflow-hidden border border-slate-200/80 shadow-inner">
                    <span className="bg-slate-50 px-3.5 flex items-center text-slate-400 border-r border-slate-100 text-xs font-medium">
                      slick.lnk/
                    </span>
                    <input
                      type="text"
                      placeholder="promo2026"
                      value={customCode}
                      onChange={(e) => setCustomCode(e.target.value)}
                      className="w-full px-3.5 py-2.5 bg-white text-slate-800 focus:outline-none text-sm font-semibold"
                    />
                  </div>
                  <span className="text-[10px] text-slate-400 font-medium">
                    3-15 chars: letters, numbers, dashes, underscores.
                  </span>
                </div>
              )}

              {/* Message Outputs */}
              {shortenError && (
                <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-100 text-rose-600 text-xs font-semibold">
                  {shortenError}
                </div>
              )}

              {shortenSuccess && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-100 flex flex-col gap-2.5 animate-fadeIn">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-emerald-800 flex items-center gap-1.5">
                      <Check className="h-4 w-4 bg-emerald-600 text-white rounded-full p-0.5" />
                      Link shortened!
                    </span>
                  </div>
                  <div className="flex items-center justify-between bg-white p-2.5 rounded-xl border border-emerald-100/60 shadow-sm gap-2">
                    <span className="text-xs font-bold text-slate-700 truncate select-all">
                      {shortenSuccess.shortUrl}
                    </span>
                    <button
                      type="button"
                      onClick={() => handleCopy(shortenSuccess.shortUrl, shortenSuccess.id)}
                      className="p-1.5 rounded-lg hover:bg-slate-50 text-slate-500 hover:text-indigo-600 transition-colors flex items-center justify-center"
                    >
                      {copiedId === shortenSuccess.id ? (
                        <Check className="h-4 w-4 text-emerald-600 animate-scaleIn" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>
              )}

              <button
                type="submit"
                disabled={loadingShorten}
                className="w-full py-3 rounded-2xl bg-indigo-600 text-white font-bold text-sm shadow-lg shadow-indigo-600/25 hover:bg-indigo-700 hover:shadow-indigo-600/35 transition-all flex items-center justify-center gap-2 disabled:bg-indigo-400 disabled:shadow-none hover:-translate-y-0.5 duration-200 cursor-pointer"
              >
                {loadingShorten ? (
                  <>
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Creating short link...
                  </>
                ) : (
                  <>
                    Shorten Link
                    <ArrowRight className="h-4 w-4" />
                  </>
                )}
              </button>
            </form>
          </div>

          {/* URL List Container */}
          <div className="glass-panel p-6 rounded-3xl flex flex-col gap-4 flex-1 min-h-[380px]">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
              <h2 className="text-lg font-bold text-slate-900 flex items-center gap-1.5">
                My Links
                <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-600 text-xs font-extrabold">
                  {urls.length}
                </span>
              </h2>
            </div>

            {/* Search Input */}
            <div className="relative">
              <span className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-slate-400">
                <Search className="h-4 w-4" />
              </span>
              <input
                type="text"
                placeholder="Search link title, short code..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-4 py-2.5 rounded-2xl border border-slate-200/80 bg-white/40 focus:bg-white text-slate-700 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 transition-all text-xs font-semibold shadow-inner"
              />
            </div>

            {/* Scrollable List */}
            <div className="flex-1 overflow-y-auto max-h-[460px] pr-1 flex flex-col gap-3 no-scrollbar">
              {loadingUrls && urls.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2.5 py-16">
                  <Loader2 className="h-8 w-8 animate-spin text-indigo-500" />
                  <p className="text-xs text-slate-400 font-semibold">Loading your links...</p>
                </div>
              ) : filteredUrls.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center gap-2 py-16 text-center">
                  <Link2 className="h-8 w-8 text-slate-300" />
                  <p className="text-sm font-bold text-slate-500">No links found</p>
                  <p className="text-xs text-slate-400 font-medium max-w-[200px] mx-auto">
                    {searchQuery ? "Try refining your search keyword." : "Shorten your first URL to display statistics."}
                  </p>
                </div>
              ) : (
                filteredUrls.map((url) => {
                  const isSelected = selectedUrlId === url.id;
                  return (
                    <div
                      key={url.id}
                      onClick={() => handleSelectUrl(url.id)}
                      className={`p-4 rounded-2xl cursor-pointer border transition-all flex flex-col gap-2 relative group ${
                        isSelected
                          ? "bg-indigo-50/50 border-indigo-200 shadow-sm"
                          : "bg-white/45 border-slate-100 hover:border-slate-200/80 hover:bg-slate-50/50"
                      }`}
                    >
                      <div className="flex justify-between items-start gap-3">
                        <div className="flex-1 min-w-0">
                          <h3 className="text-xs font-bold text-slate-800 truncate mb-0.5 group-hover:text-indigo-600 transition-colors">
                            {url.title || url.originalUrl}
                          </h3>
                          <span className="text-[10px] text-indigo-600 font-extrabold bg-indigo-50 px-2 py-0.5 rounded-full border border-indigo-100/40">
                            {url.shortCode}
                          </span>
                        </div>

                        {/* Clicks Badge */}
                        <div className="flex flex-col items-end shrink-0">
                          <span className="text-[10px] font-bold text-slate-400 uppercase tracking-wide">Clicks</span>
                          <span className="text-sm font-extrabold text-slate-900">{url.clicksCount}</span>
                        </div>
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 font-semibold pt-1 border-t border-slate-100/40">
                        <span className="flex items-center gap-1">
                          <Calendar className="h-3 w-3" />
                          {new Date(url.createdAt).toLocaleDateString("en-US", {
                            month: "short",
                            day: "numeric",
                            year: "numeric",
                          })}
                        </span>
                        
                        <div className="flex items-center gap-2" onClick={(e) => e.stopPropagation()}>
                          <button
                            onClick={() => handleCopy(url.shortUrl, url.id)}
                            className="p-1 rounded bg-slate-50 border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all flex items-center justify-center"
                            title="Copy link"
                          >
                            {copiedId === url.id ? (
                              <Check className="h-3 w-3 text-emerald-600" />
                            ) : (
                              <Copy className="h-3 w-3" />
                            )}
                          </button>
                          <a
                            href={url.shortUrl}
                            target="_blank"
                            rel="noreferrer"
                            className="p-1 rounded bg-slate-50 border border-slate-100 text-slate-400 hover:text-indigo-600 hover:border-indigo-100 transition-all flex items-center justify-center"
                            title="Visit link"
                          >
                            <ExternalLink className="h-3 w-3" />
                          </a>
                        </div>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>

        {/* Right Area - Analytics Details Panel (7 Cols) */}
        <div className="lg:col-span-7">
          {loadingAnalytics ? (
            <div className="glass-panel p-10 rounded-3xl min-h-[600px] flex flex-col items-center justify-center gap-4">
              <Loader2 className="h-10 w-10 animate-spin text-indigo-500" />
              <p className="text-sm text-slate-500 font-bold">Fetching detailed statistics...</p>
              <p className="text-xs text-slate-400 font-medium">Reading click events and visitor data from database.</p>
            </div>
          ) : !analyticsData ? (
            <div className="glass-panel p-10 rounded-3xl min-h-[600px] flex flex-col items-center justify-center text-center gap-4 border border-dashed border-slate-300">
              <BarChart3 className="h-14 w-14 text-indigo-200" />
              <h3 className="text-lg font-bold text-slate-700">Detailed Analytics</h3>
              <p className="text-sm text-slate-400 max-w-[280px] font-medium leading-relaxed">
                Please shorten a link or select an existing link from the checklist to review visitor metrics.
              </p>
            </div>
          ) : (
            <div className="flex flex-col gap-6 animate-fadeIn">
              {/* Selected URL Card */}
              <div className="glass-panel p-6 rounded-3xl flex flex-col gap-4">
                <div className="flex flex-col sm:flex-row justify-between items-start gap-4">
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-slate-400 uppercase tracking-widest font-extrabold">Active Link</span>
                    <h2 className="text-xl font-bold text-slate-900 truncate mb-1">
                      {analyticsData.url.title}
                    </h2>
                    <p className="text-xs text-slate-400 font-medium truncate">
                      Destination: <a href={analyticsData.url.originalUrl} target="_blank" rel="noreferrer" className="text-slate-500 underline hover:text-indigo-600">{analyticsData.url.originalUrl}</a>
                    </p>
                  </div>
                  <span className="text-xs text-slate-400 font-bold bg-slate-100 border border-slate-100 px-3 py-1.5 rounded-xl flex items-center gap-1.5 self-start">
                    <Calendar className="h-3.5 w-3.5" />
                    {new Date(analyticsData.url.createdAt).toLocaleDateString("en-US", {
                      month: "short",
                      day: "numeric",
                      year: "numeric",
                    })}
                  </span>
                </div>

                <div className="flex items-center gap-3 bg-indigo-50/40 p-3.5 rounded-2xl border border-indigo-100/30">
                  <div className="flex-1 min-w-0">
                    <span className="text-[10px] text-indigo-500 uppercase tracking-widest font-extrabold block">Short Link</span>
                    <span className="text-sm font-extrabold text-slate-800 truncate block select-all">
                      {analyticsData.url.shortUrl}
                    </span>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => handleCopy(analyticsData.url.shortUrl, analyticsData.url.id, true)}
                      className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-100 shadow-sm transition-all flex items-center justify-center gap-1.5 text-xs font-bold"
                    >
                      {copiedSelected ? (
                        <>
                          <Check className="h-4 w-4 text-emerald-600" />
                          Copied!
                        </>
                      ) : (
                        <>
                          <Copy className="h-4 w-4" />
                          Copy Link
                        </>
                      )}
                    </button>
                    <a
                      href={analyticsData.url.shortUrl}
                      target="_blank"
                      rel="noreferrer"
                      className="p-2 rounded-xl bg-white border border-slate-200 text-slate-500 hover:text-indigo-600 hover:border-indigo-100 shadow-sm transition-all flex items-center justify-center"
                      title="Open short link"
                    >
                      <ExternalLink className="h-4 w-4" />
                    </a>
                  </div>
                </div>
              </div>

              {/* Quick Stats Grid */}
              <div className="grid grid-cols-3 gap-4">
                <div className="glass-panel p-4 rounded-2xl flex flex-col gap-1 text-center sm:text-left">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold">Total Clicks</span>
                  <div className="flex items-baseline justify-center sm:justify-start gap-1">
                    <span className="text-2xl font-extrabold text-slate-900">{analyticsData.analytics.totalClicks}</span>
                    <span className="text-xs text-indigo-500 font-bold">hits</span>
                  </div>
                </div>
                <div className="glass-panel p-4 rounded-2xl flex flex-col gap-1 text-center sm:text-left">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold">Top Source</span>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5">
                    <Globe className="h-4 w-4 text-indigo-500 shrink-0" />
                    <span className="text-sm font-extrabold text-slate-800 truncate">
                      {analyticsData.analytics.referrerStats[0]?.name || "N/A"}
                    </span>
                  </div>
                </div>
                <div className="glass-panel p-4 rounded-2xl flex flex-col gap-1 text-center sm:text-left">
                  <span className="text-[10px] text-slate-400 uppercase tracking-wider font-extrabold">Desktop Traffic</span>
                  <div className="flex items-center justify-center sm:justify-start gap-1.5">
                    <Laptop className="h-4 w-4 text-pink-500 shrink-0" />
                    <span className="text-sm font-extrabold text-slate-800">
                      {(() => {
                        const total = analyticsData.analytics.totalClicks;
                        if (total === 0) return "0%";
                        const desk = analyticsData.analytics.deviceStats.find(d => d.name === "Desktop")?.count || 0;
                        return `${Math.round((desk / total) * 100)}%`;
                      })()}
                    </span>
                  </div>
                </div>
              </div>

              {/* Chart: Click Volume History */}
              <div className="glass-panel p-6 rounded-3xl">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                  <TrendingUp className="h-4 w-4 text-indigo-500" />
                  Link Clicks History (Last 14 days)
                </h3>
                <div className="h-64 w-full min-w-0">
                  {isMounted ? (
                    analyticsData.analytics.clicksOverTime.length === 0 ? (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold">
                        No click history recorded yet.
                      </div>
                    ) : (
                      <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                        <AreaChart
                          data={analyticsData.analytics.clicksOverTime}
                          margin={{ top: 10, right: 10, left: -20, bottom: 0 }}
                        >
                          <defs>
                            <linearGradient id="colorClicks" x1="0" y1="0" x2="0" y2="1">
                              <stop offset="5%" stopColor="#6366f1" stopOpacity={0.25} />
                              <stop offset="95%" stopColor="#6366f1" stopOpacity={0.0} />
                            </linearGradient>
                          </defs>
                          <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#f1f5f9" />
                          <XAxis
                            dataKey="date"
                            stroke="#94a3b8"
                            fontSize={10}
                            fontWeight={600}
                            tickLine={false}
                            axisLine={false}
                          />
                          <YAxis
                            stroke="#94a3b8"
                            fontSize={10}
                            fontWeight={600}
                            tickLine={false}
                            axisLine={false}
                            allowDecimals={false}
                          />
                          <Tooltip
                            contentStyle={{
                              background: "rgba(255, 255, 255, 0.95)",
                              border: "1px solid #e2e8f0",
                              borderRadius: "12px",
                              fontSize: "12px",
                              boxShadow: "0 4px 12px rgba(148, 163, 184, 0.08)",
                            }}
                            labelStyle={{ fontWeight: "bold", color: "#1e293b" }}
                          />
                          <Area
                            type="monotone"
                            dataKey="clicks"
                            stroke="#6366f1"
                            strokeWidth={3}
                            fillOpacity={1}
                            fill="url(#colorClicks)"
                          />
                        </AreaChart>
                      </ResponsiveContainer>
                    )
                  ) : (
                    <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold">
                      Generating chart...
                    </div>
                  )}
                </div>
              </div>

              {/* Sub-Charts Grid: Referrer, Device, Browser */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                {/* Referrers Bar Chart */}
                <div className="glass-panel p-5 rounded-2xl flex flex-col">
                  <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-1">
                    <Globe className="h-4 w-4 text-indigo-500" />
                    Top Traffic Sources
                  </h4>
                  <div className="h-48 w-full flex-1 min-w-0">
                    {isMounted ? (
                      analyticsData.analytics.referrerStats.length === 0 ? (
                        <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold">
                          No referrer data available.
                        </div>
                      ) : (
                        <ResponsiveContainer width="100%" height="100%" minWidth={0}>
                          <BarChart
                            data={analyticsData.analytics.referrerStats}
                            layout="vertical"
                            margin={{ top: 5, right: 10, left: -10, bottom: 5 }}
                          >
                            <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                            <XAxis
                              type="number"
                              stroke="#94a3b8"
                              fontSize={10}
                              fontWeight={600}
                              tickLine={false}
                              axisLine={false}
                              allowDecimals={false}
                            />
                            <YAxis
                              dataKey="name"
                              type="category"
                              stroke="#475569"
                              fontSize={10}
                              fontWeight={600}
                              tickLine={false}
                              axisLine={false}
                              width={70}
                            />
                            <Tooltip
                              contentStyle={{
                                background: "#ffffff",
                                border: "1px solid #e2e8f0",
                                borderRadius: "10px",
                                fontSize: "11px",
                              }}
                            />
                            <Bar dataKey="count" radius={[0, 6, 6, 0]} barSize={16}>
                              {analyticsData.analytics.referrerStats.map((entry, index) => (
                                <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                              ))}
                            </Bar>
                          </BarChart>
                        </ResponsiveContainer>
                      )
                    ) : (
                      <div className="h-full flex items-center justify-center text-xs text-slate-400 font-semibold">
                        Loading chart...
                      </div>
                    )}
                  </div>
                </div>

                {/* Device Breakdown List */}
                <div className="glass-panel p-5 rounded-2xl flex flex-col justify-between">
                  <div>
                    <h4 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-1">
                      <Laptop className="h-4 w-4 text-indigo-500" />
                      Devices & Browsers
                    </h4>
                    
                    {analyticsData.analytics.totalClicks === 0 ? (
                      <div className="py-10 text-center text-xs text-slate-400 font-semibold">
                        No visitor browser/device logs.
                      </div>
                    ) : (
                      <div className="flex flex-col gap-4">
                        {/* Device breakdown */}
                        <div>
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Device types</span>
                          <div className="flex flex-col gap-2">
                            {analyticsData.analytics.deviceStats.map((device, idx) => {
                              const total = analyticsData.analytics.totalClicks;
                              const percentage = Math.round((device.count / total) * 100);
                              return (
                                <div key={device.name} className="flex items-center gap-3">
                                  {device.name === "Mobile" ? (
                                    <Smartphone className="h-4 w-4 text-indigo-500" />
                                  ) : (
                                    <Laptop className="h-4 w-4 text-pink-500" />
                                  )}
                                  <div className="flex-1">
                                    <div className="flex justify-between text-xs font-bold text-slate-700 mb-0.5">
                                      <span>{device.name}</span>
                                      <span>{device.count} ({percentage}%)</span>
                                    </div>
                                    <div className="w-full bg-slate-100 h-2 rounded-full overflow-hidden">
                                      <div
                                        className="h-full rounded-full"
                                        style={{
                                          width: `${percentage}%`,
                                          backgroundColor: COLORS[idx % COLORS.length],
                                        }}
                                      />
                                    </div>
                                  </div>
                                </div>
                              );
                            })}
                          </div>
                        </div>

                        {/* Browser breakdown tags */}
                        <div className="pt-2 border-t border-slate-100">
                          <span className="text-[10px] text-slate-400 font-bold uppercase tracking-wider block mb-2">Top Browsers</span>
                          <div className="flex flex-wrap gap-2">
                            {analyticsData.analytics.browserStats.map((browser, idx) => (
                              <span
                                key={browser.name}
                                className="px-2.5 py-1 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-600 flex items-center gap-1.5"
                              >
                                <span
                                  className="h-2 w-2 rounded-full shrink-0"
                                  style={{ backgroundColor: COLORS[idx % COLORS.length] }}
                                />
                                {browser.name}: <span className="text-slate-800">{browser.count}</span>
                              </span>
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Click History Log Table */}
              <div className="glass-panel p-6 rounded-3xl">
                <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-4 flex items-center gap-1.5">
                  <Calendar className="h-4 w-4 text-indigo-500" />
                  Recent Hits Log (Last 30 clicks)
                </h3>
                {analyticsData.analytics.recentClicks.length === 0 ? (
                  <div className="py-12 text-center text-xs text-slate-400 font-semibold border border-dashed border-slate-200 rounded-2xl">
                    No clicks recorded for this link yet.
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="w-full text-left text-xs font-medium">
                      <thead>
                        <tr className="border-b border-slate-100 text-slate-400 font-bold uppercase tracking-wider">
                          <th className="py-3 px-2">Timestamp</th>
                          <th className="py-3 px-2">Referrer</th>
                          <th className="py-3 px-2">Browser</th>
                          <th className="py-3 px-2">Device</th>
                          <th className="py-3 px-2">IP Hash</th>
                        </tr>
                      </thead>
                      <tbody className="text-slate-600 font-semibold divide-y divide-slate-100/50">
                        {analyticsData.analytics.recentClicks.map((click) => (
                          <tr key={click.id} className="hover:bg-slate-50/50 transition-colors">
                            <td className="py-3 px-2 text-slate-900 font-bold">
                              {new Date(click.timestamp).toLocaleString("en-US", {
                                month: "short",
                                day: "numeric",
                                hour: "2-digit",
                                minute: "2-digit",
                                second: "2-digit",
                              })}
                            </td>
                            <td className="py-3 px-2 truncate max-w-[120px]" title={click.referer}>
                              {click.referer}
                            </td>
                            <td className="py-3 px-2">{click.browser}</td>
                            <td className="py-3 px-2">
                              <span className="flex items-center gap-1">
                                {click.device === "Mobile" ? (
                                  <Smartphone className="h-3.5 w-3.5 text-indigo-500" />
                                ) : (
                                  <Laptop className="h-3.5 w-3.5 text-pink-500" />
                                )}
                                {click.device}
                              </span>
                            </td>
                            <td className="py-3 px-2 text-slate-400 font-mono text-[10px]">{click.ip}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
