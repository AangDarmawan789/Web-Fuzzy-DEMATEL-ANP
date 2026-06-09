<!DOCTYPE html>
<html lang="id">
<head>
    <meta charset="UTF-8">
    <meta name="viewport" content="width=device-width, initial-scale=1.0">
    <title>SaltGov DSS - Beranda</title>
    <script src="https://cdn.tailwindcss.com"></script>
    <link href="https://fonts.googleapis.com/css2?family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap" rel="stylesheet">
    <script src="https://unpkg.com/lucide@latest"></script>
    <style>
        body {
            font-family: 'Plus Jakarta Sans', sans-serif;
            background-color: #0f172a;
            color: white;
            overflow-x: hidden;
        }
        .bg-grid {
            background-size: 40px 40px;
            background-image: linear-gradient(to right, rgba(255, 255, 255, 0.05) 1px, transparent 1px),
                              linear-gradient(to bottom, rgba(255, 255, 255, 0.05) 1px, transparent 1px);
            mask-image: linear-gradient(to bottom, black 40%, transparent 100%);
            -webkit-mask-image: linear-gradient(to bottom, black 40%, transparent 100%);
        }
        .glow {
            position: absolute;
            width: 600px;
            height: 600px;
            background: radial-gradient(circle, rgba(99,102,241,0.2) 0%, rgba(0,0,0,0) 70%);
            top: -200px;
            left: -200px;
            border-radius: 50%;
            z-index: -1;
        }
        .glow-2 {
            position: absolute;
            width: 800px;
            height: 800px;
            background: radial-gradient(circle, rgba(16,185,129,0.15) 0%, rgba(0,0,0,0) 70%);
            bottom: -300px;
            right: -200px;
            border-radius: 50%;
            z-index: -1;
        }
        .bg-image {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background-image: url('/img/bg-salt.png');
            background-size: cover;
            background-position: center;
            background-repeat: no-repeat;
            z-index: -3;
        }
        .bg-overlay {
            position: fixed;
            top: 0;
            left: 0;
            width: 100vw;
            height: 100vh;
            background: linear-gradient(to bottom, rgba(15, 23, 42, 0.4) 0%, rgba(15, 23, 42, 0.95) 100%);
            z-index: -2;
            backdrop-filter: blur(2px);
        }
    </style>
</head>
<body class="relative min-h-screen flex flex-col selection:bg-indigo-500 selection:text-white">
    <div class="bg-image"></div>
    <div class="bg-overlay"></div>
    <div class="glow"></div>
    <div class="glow-2"></div>
    <div class="absolute inset-0 bg-grid z-[-1]"></div>

    <!-- Navigation -->
    <nav class="container mx-auto px-6 py-6 flex justify-between items-center">
        <div class="flex items-center gap-3">
            <div class="p-2 bg-indigo-600 rounded-lg text-white">
                <i data-lucide="network"></i>
            </div>
            <div>
                <h1 class="font-bold text-xl tracking-tight leading-none">SaltGov DSS</h1>
                <span class="text-[10px] text-indigo-300 font-semibold tracking-wider uppercase">Fuzzy DEMATEL-ANP</span>
            </div>
        </div>
        <div>
            <a href="/dashboard" class="px-5 py-2.5 bg-white/10 hover:bg-white/20 border border-white/20 rounded-full text-sm font-semibold transition-all backdrop-blur-sm flex items-center gap-2">
                Akses Dasbor <i data-lucide="arrow-right" class="w-4 h-4"></i>
            </a>
        </div>
    </nav>

    <!-- Hero Section -->
    <main class="flex-1 flex flex-col justify-center items-center text-center px-6 mt-12 mb-24 relative z-10">
        <div class="inline-flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 text-xs font-bold mb-8 uppercase tracking-widest backdrop-blur-sm">
            <span class="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            Sistem Aktif & Siap Digunakan
        </div>
        
        <h2 class="text-5xl md:text-7xl font-extrabold tracking-tight mb-6 leading-tight max-w-5xl">
            Keputusan Strategis <br>
            <span class="text-transparent bg-clip-text bg-gradient-to-r from-indigo-400 to-emerald-400">
                Tata Kelola Pergaraman Nasional
            </span>
        </h2>
        
        <p class="text-slate-400 text-lg md:text-xl max-w-2xl mb-12 leading-relaxed">
            Platform Decision Support System (DSS) berbasis <strong>Fuzzy DEMATEL-ANP</strong> untuk memetakan kausalitas dan menentukan prioritas kebijakan pada ekosistem rantai pasok komoditas garam di Indonesia.
        </p>
        
        <div class="flex flex-wrap gap-4 justify-center">
            <a href="/dashboard" class="px-8 py-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-full font-bold text-lg transition-all shadow-[0_0_30px_rgba(79,70,229,0.3)] hover:shadow-[0_0_40px_rgba(79,70,229,0.5)] flex items-center gap-2 transform hover:-translate-y-1">
                <i data-lucide="activity"></i> Mulai Analisis
            </a>
            <a href="#features" class="px-8 py-4 bg-slate-800/80 hover:bg-slate-700 border border-slate-700 text-slate-200 rounded-full font-bold text-lg transition-all flex items-center gap-2 backdrop-blur-sm">
                Pelajari Modul
            </a>
        </div>
    </main>

    <!-- Features -->
    <section id="features" class="container mx-auto px-6 pb-24 grid grid-cols-1 md:grid-cols-3 gap-8 relative z-10">
        <div class="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md hover:bg-white/10 transition-colors">
            <div class="w-12 h-12 bg-indigo-500/20 text-indigo-400 rounded-2xl flex items-center justify-center mb-6 border border-indigo-500/30">
                <i data-lucide="brain-circuit"></i>
            </div>
            <h3 class="text-xl font-bold mb-3">Fuzzy Logic Integration</h3>
            <p class="text-slate-400 text-sm leading-relaxed">Menangani ambiguitas dan ketidakpastian dalam penilaian pakar menggunakan pendekatan Triangular Fuzzy Numbers (TFN) dan teknik defuzzifikasi GMIR.</p>
        </div>
        
        <div class="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md hover:bg-white/10 transition-colors">
            <div class="w-12 h-12 bg-emerald-500/20 text-emerald-400 rounded-2xl flex items-center justify-center mb-6 border border-emerald-500/30">
                <i data-lucide="share-2"></i>
            </div>
            <h3 class="text-xl font-bold mb-3">Causal Mapping (IRM)</h3>
            <p class="text-slate-400 text-sm leading-relaxed">Secara otomatis memisahkan 7 faktor kunci pergaraman ke dalam kelompok Penyebab (Cause) dan Akibat (Effect) untuk mengidentifikasi akar permasalahan.</p>
        </div>
        
        <div class="p-8 rounded-3xl bg-white/5 border border-white/10 backdrop-blur-md hover:bg-white/10 transition-colors">
            <div class="w-12 h-12 bg-blue-500/20 text-blue-400 rounded-2xl flex items-center justify-center mb-6 border border-blue-500/30">
                <i data-lucide="target"></i>
            </div>
            <h3 class="text-xl font-bold mb-3">DANP Supermatrix</h3>
            <p class="text-slate-400 text-sm leading-relaxed">Menghitung bobot prioritas global secara presisi melalui limit supermatrix, memberikan rekomendasi kebijakan yang paling mendesak untuk diintervensi.</p>
        </div>
    </section>

    <footer class="border-t border-white/10 py-8 text-center text-slate-500 text-xs relative z-10">
        <p>&copy; 2026 SaltGov DSS. Dikembangkan untuk Tata Kelola Pergaraman Nasional Indonesia.</p>
    </footer>

    <script>
        lucide.createIcons();
    </script>
</body>
</html>
