<div class="glass-panel rounded-2xl shadow-sm border border-slate-200 overflow-hidden flex flex-col h-[700px]">
    <div class="p-6 border-b border-slate-200 bg-white/50 flex justify-between items-center">
        <div>
            <h3 class="text-lg font-display font-bold text-slate-800">Causal Interrelationship Map (IRM)</h3>
            <p class="text-sm text-slate-500 mt-1">Dynamic scatter plot of coordinates and interdependency network graph.</p>
        </div>
        <div class="flex bg-slate-100 p-1 rounded-lg border border-slate-200">
            <button @click="chartMode = 'fuzzy'; renderCharts()" 
                    :class="chartMode === 'fuzzy' ? 'bg-white shadow-sm text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-700'"
                    class="px-3 py-1.5 rounded-md text-xs transition-all">Fuzzy Approach</button>
            <button @click="chartMode = 'crisp'; renderCharts()" 
                    :class="chartMode === 'crisp' ? 'bg-white shadow-sm text-indigo-600 font-bold' : 'text-slate-500 hover:text-slate-700'"
                    class="px-3 py-1.5 rounded-md text-xs transition-all">Crisp Approach</button>
        </div>
    </div>
    
    <div class="flex-1 relative p-4 flex flex-col">
        <template x-if="isLoading">
            <div class="absolute inset-0 z-10 bg-white/60 backdrop-blur-sm flex items-center justify-center">
                <div class="flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-lg border border-slate-200">
                    <i data-lucide="loader-2" class="w-5 h-5 text-indigo-600 animate-spin"></i>
                    <span class="text-sm font-bold text-slate-700">Calculating Matrix Inversions...</span>
                </div>
            </div>
        </template>
        
        <div class="flex-1 min-h-[300px] mb-4 relative">
            <div id="scatter-chart" class="absolute inset-0"></div>
        </div>
        <div class="h-px w-full bg-slate-200 my-2"></div>
        <div class="flex-1 min-h-[250px] relative">
            <div id="graph-chart" class="absolute inset-0"></div>
        </div>
    </div>
</div>
