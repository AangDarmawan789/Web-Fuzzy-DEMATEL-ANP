<div class="grid grid-cols-1 md:grid-cols-3 gap-6">
    <!-- Alpha Cut Threshold -->
    <div class="glass-panel p-6 rounded-2xl">
        <div class="flex justify-between items-start">
            <div>
                <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Alpha-Cut Threshold</p>
                <div class="flex items-end gap-2">
                    <h3 class="text-3xl font-display font-bold text-slate-800" x-text="threshold.toFixed(2)">0.15</h3>
                    <span class="text-sm text-slate-500 mb-1">cutoff</span>
                </div>
            </div>
            <div class="p-3 bg-blue-50 text-blue-600 rounded-xl">
                <i data-lucide="sliders-horizontal"></i>
            </div>
        </div>
        <div class="mt-4">
            <input type="range" x-model.number="threshold" @change="calculateMatrix()" min="0" max="1" step="0.01" class="w-full accent-indigo-600">
        </div>
    </div>

    <!-- Total Experts -->
    <div class="glass-panel p-6 rounded-2xl">
        <div class="flex justify-between items-start">
            <div>
                <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Experts Participated</p>
                <div class="flex items-end gap-2">
                    <h3 class="text-3xl font-display font-bold text-slate-800" x-text="experts.length">1</h3>
                    <span class="text-sm text-slate-500 mb-1">evaluations</span>
                </div>
            </div>
            <div class="p-3 bg-emerald-50 text-emerald-600 rounded-xl">
                <i data-lucide="users"></i>
            </div>
        </div>
        <div class="mt-4 flex items-center justify-between">
            <div class="flex -space-x-2">
                <template x-for="(exp, i) in experts" :key="i">
                    <div class="w-8 h-8 rounded-full bg-emerald-100 border-2 border-white flex items-center justify-center text-xs font-bold text-emerald-700" x-text="exp.name.charAt(0)"></div>
                </template>
            </div>
        </div>
    </div>

    <!-- Dominant Cause -->
    <div class="glass-panel p-6 rounded-2xl relative overflow-hidden">
        <div class="absolute -right-4 -top-4 opacity-5 text-indigo-600">
            <i data-lucide="trending-up" class="w-32 h-32"></i>
        </div>
        <div class="flex justify-between items-start relative z-10">
            <div>
                <p class="text-sm font-semibold text-slate-500 uppercase tracking-wider mb-1">Dominant Cause Factor</p>
                <div class="flex flex-col gap-1 mt-2">
                    <template x-if="isLoading">
                        <div class="h-8 w-24 skeleton rounded"></div>
                    </template>
                    <template x-if="!isLoading">
                        <h3 class="text-3xl font-display font-bold text-indigo-600" x-text="results?.dominantCause || 'N/A'">REG</h3>
                    </template>
                </div>
            </div>
            <div class="p-3 bg-indigo-50 text-indigo-600 rounded-xl">
                <i data-lucide="target"></i>
            </div>
        </div>
    </div>
</div>
