<div class="glass-panel rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
    <div class="p-6 border-b border-slate-200 bg-white/50">
        <h3 class="text-lg font-display font-bold text-slate-800">Analytical Outcomes</h3>
        <p class="text-sm text-slate-500 mt-1">Prominence and Net Relation classification based on Total-Relation matrix.</p>
    </div>
    
    <div class="relative overflow-x-auto">
        <template x-if="isLoading">
            <div class="p-6 space-y-4">
                <div class="h-10 skeleton rounded w-full"></div>
                <div class="h-10 skeleton rounded w-full"></div>
                <div class="h-10 skeleton rounded w-full"></div>
                <div class="h-10 skeleton rounded w-full"></div>
                <div class="h-10 skeleton rounded w-full"></div>
            </div>
        </template>
        
        <template x-if="!isLoading && results">
            <table class="w-full text-sm text-left">
                <thead class="text-xs text-slate-500 uppercase bg-slate-50/50">
                    <tr>
                        <th class="px-6 py-4 font-semibold">Criterion</th>
                        <th class="px-6 py-4 font-semibold text-right">Row Sum (D)</th>
                        <th class="px-6 py-4 font-semibold text-right">Col Sum (R)</th>
                        <th class="px-6 py-4 font-semibold text-right">Prominence (D+R)</th>
                        <th class="px-6 py-4 font-semibold text-right">Net Relation (D-R)</th>
                        <th class="px-6 py-4 font-semibold text-center">Group</th>
                    </tr>
                </thead>
                <tbody>
                    <template x-for="(crit, i) in criteria" :key="i">
                        <tr class="border-b border-slate-100 hover:bg-slate-50/50 transition-colors">
                            <td class="px-6 py-4">
                                <div class="flex items-center gap-2">
                                    <span class="font-bold text-slate-700" x-text="crit.id"></span>
                                    <span class="text-slate-500 text-xs hidden md:inline" x-text="crit.name"></span>
                                </div>
                            </td>
                            <td class="px-6 py-4 text-right font-mono text-slate-600" x-text="results.D[i].toFixed(3)"></td>
                            <td class="px-6 py-4 text-right font-mono text-slate-600" x-text="results.R[i].toFixed(3)"></td>
                            <td class="px-6 py-4 text-right font-mono font-bold text-slate-800" x-text="results.prominence[i].toFixed(3)"></td>
                            <td class="px-6 py-4 text-right font-mono font-bold" 
                                :class="results.relation[i] >= 0 ? 'text-emerald-600' : 'text-blue-600'" 
                                x-text="results.relation[i].toFixed(3)"></td>
                            <td class="px-6 py-4 text-center">
                                <span class="px-2.5 py-1 rounded-full text-xs font-bold"
                                      :class="results.classifications[i] === 'Cause' ? 'bg-emerald-100 text-emerald-700 border border-emerald-200' : 'bg-blue-100 text-blue-700 border border-blue-200'"
                                      x-text="results.classifications[i]">
                                </span>
                            </td>
                        </tr>
                    </template>
                </tbody>
            </table>
        </template>
    </div>
</div>
