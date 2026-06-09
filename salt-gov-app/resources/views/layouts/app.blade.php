<!DOCTYPE html>
<html lang="en" class="antialiased text-slate-800">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>Fuzzy DEMATEL-ANP | Enterprise Decision Support</title>
    <!-- Tailwind CSS (via CDN for standalone testing) -->
    <script src="https://cdn.tailwindcss.com"></script>
    <script>
        tailwind.config = {
            theme: {
                extend: {
                    fontFamily: {
                        sans: ['Inter', 'sans-serif'],
                        display: ['Plus Jakarta Sans', 'sans-serif'],
                    },
                    colors: {
                        brand: {
                            50: '#eff6ff',
                            100: '#dbeafe',
                            500: '#3b82f6',
                            600: '#2563eb',
                            900: '#1e3a8a',
                        }
                    }
                }
            }
        }
    </script>
    <!-- Google Fonts -->
    <link href="https://fonts.googleapis.com/css2?family=Inter:wght@400;500;600&family=Plus+Jakarta+Sans:wght@600;700&display=swap" rel="stylesheet">
    <!-- Alpine.js -->
    <script defer src="https://cdn.jsdelivr.net/npm/alpinejs@3.x.x/dist/cdn.min.js"></script>
    <!-- ECharts -->
    <script src="https://cdn.jsdelivr.net/npm/echarts@5.5.0/dist/echarts.min.js"></script>
    <!-- Lucide Icons -->
    <script src="https://unpkg.com/lucide@latest"></script>

    <style>
        .glass-panel {
            background: rgba(255, 255, 255, 0.85);
            backdrop-filter: blur(12px);
            -webkit-backdrop-filter: blur(12px);
            border: 1px solid rgba(255, 255, 255, 0.3);
            box-shadow: 0 4px 6px -1px rgba(0, 0, 0, 0.05), 0 2px 4px -1px rgba(0, 0, 0, 0.03);
        }
        [x-cloak] { display: none !important; }
        
        .skeleton {
            background-color: #e2e8f0;
            border-radius: 0.375rem;
            position: relative;
            overflow: hidden;
        }
        .skeleton::after {
            position: absolute;
            top: 0;
            right: 0;
            bottom: 0;
            left: 0;
            transform: translateX(-100%);
            background-image: linear-gradient(
                90deg,
                rgba(255, 255, 255, 0) 0,
                rgba(255, 255, 255, 0.2) 20%,
                rgba(255, 255, 255, 0.5) 60%,
                rgba(255, 255, 255, 0)
            );
            animation: shimmer 2s infinite;
            content: '';
        }
        @keyframes shimmer {
            100% {
                transform: translateX(100%);
            }
        }
        body {
            background-color: #f8fafc;
            background-image: radial-gradient(circle at 100% 0%, #e0e7ff 0%, transparent 25%),
                              radial-gradient(circle at 0% 100%, #dcfce7 0%, transparent 25%);
            background-attachment: fixed;
        }
    </style>
</head>
<body class="min-h-screen">
    
    <div class="flex h-screen overflow-hidden" x-data="dematelApp()" x-init="initApp()" x-cloak>
        <!-- Sidebar -->
        <aside class="w-64 glass-panel border-r border-slate-200 hidden md:flex flex-col z-10">
            <a href="/" class="p-6 block hover:bg-slate-50/50 transition-colors">
                <div class="flex items-center gap-3">
                    <div class="p-2 bg-indigo-600 rounded-lg text-white">
                        <i data-lucide="network"></i>
                    </div>
                    <div>
                        <h1 class="font-display font-bold text-slate-800 leading-tight">SaltGov DSS</h1>
                        <span class="text-xs text-slate-500 font-semibold tracking-wider uppercase">Fuzzy DEMATEL</span>
                    </div>
                </div>
            </a>
            
            <nav class="flex-1 px-4 py-4 space-y-2 flex flex-col">
                <div class="space-y-2">
                <a href="#" @click.prevent="currentView = 'dashboard'; $nextTick(() => renderCharts())" 
                   :class="currentView === 'dashboard' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'"
                   class="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors">
                    <i data-lucide="layout-dashboard" class="w-5 h-5"></i>
                    Executive Dashboard
                </a>
                <a href="#" @click.prevent="currentView = 'experts'" 
                   :class="currentView === 'experts' ? 'bg-indigo-50 text-indigo-700' : 'text-slate-600 hover:bg-slate-50'"
                   class="flex items-center gap-3 px-3 py-2.5 rounded-lg font-medium transition-colors">
                    <i data-lucide="users" class="w-5 h-5"></i>
                    Expert Opinions
                </a>
                </div>

                <div class="mt-auto pt-4">
                    <a href="/" class="flex items-center justify-center gap-2 px-3 py-2.5 bg-slate-800 hover:bg-slate-700 text-white rounded-lg font-bold transition-colors shadow-sm w-full">
                        <i data-lucide="home" class="w-4 h-4"></i>
                        Beranda Utama
                    </a>
                </div>
            </nav>
            
            <div class="p-4 m-4 bg-slate-50 rounded-xl border border-slate-200">
                <h4 class="text-xs font-bold text-slate-500 uppercase mb-2">Simulation Status</h4>
                <div class="flex items-center gap-2">
                    <span class="relative flex h-3 w-3">
                      <span class="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                      <span class="relative inline-flex rounded-full h-3 w-3 bg-emerald-500"></span>
                    </span>
                    <span class="text-sm font-medium text-slate-700">Engine Active</span>
                </div>
            </div>
        </aside>

        <!-- Main Content -->
        <main class="flex-1 overflow-y-auto relative">
            <header class="sticky top-0 z-20 glass-panel border-b border-slate-200 px-8 py-4 flex justify-between items-center">
                <div>
                    <h2 class="text-xl font-display font-bold text-slate-800">National Salt Governance</h2>
                    <p class="text-sm text-slate-500">Evaluating causal relationships across 7 industrial criteria.</p>
                </div>
                <div class="flex items-center gap-4">
                    <button class="p-2 text-slate-400 hover:text-slate-600 transition-colors">
                        <i data-lucide="bell"></i>
                    </button>
                    <div class="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-700 font-bold border border-indigo-200">
                        PM
                    </div>
                </div>
            </header>
            
            <div class="p-8 max-w-7xl mx-auto space-y-8" id="app-container">
                @yield('content')
            </div>
        </main>
    </div>

    @stack('scripts')
    <script>
        document.addEventListener('DOMContentLoaded', () => {
            lucide.createIcons();
        });
    </script>
</body>
</html>
