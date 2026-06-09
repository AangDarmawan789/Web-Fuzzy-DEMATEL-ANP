<div class="glass-panel rounded-2xl shadow-sm border border-slate-200 overflow-hidden">
    <div class="p-6 border-b border-slate-200 flex justify-between items-center bg-white/50">
        <div>
            <h3 class="text-lg font-display font-bold text-slate-800">Expert Judgment Matrix</h3>
            <p class="text-sm text-slate-500 mt-1">Select linguistic variables. Diagonal is locked to 'NO' (Equal Importance).</p>
        </div>
        
        <!-- Progress Indicator -->
        <div class="text-right">
            <div class="text-xs font-semibold text-slate-500 uppercase tracking-wider mb-1">Completion Progress</div>
            <div class="flex items-center gap-3">
                <div class="w-32 h-2.5 bg-slate-100 rounded-full overflow-hidden">
                    <div class="h-full bg-emerald-500 transition-all duration-500" :style="`width: ${(completedCells / 42) * 100}%`"></div>
                </div>
                <span class="text-sm font-bold text-slate-700"><span x-text="completedCells"></span> / 42</span>
            </div>
        </div>
    </div>

    <div class="p-6 overflow-x-auto">
        <div class="flex gap-2 mb-4">
            <template x-for="(exp, idx) in experts" :key="idx">
                <button 
                    @click="activeExpert = idx"
                    :class="activeExpert === idx ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                    class="px-4 py-2 rounded-lg text-sm font-medium transition-all"
                    x-text="exp.name"></button>
            </template>
        </div>

        <table class="w-full text-left border-collapse min-w-max">
            <thead>
                <tr>
                    <th class="p-3 border-b-2 border-slate-200 text-slate-400 font-medium">Criteria</th>
                    <template x-for="crit in criteria" :key="crit.id">
                        <th class="p-3 border-b-2 border-slate-200 text-slate-700 font-bold text-center" x-text="crit.id" :title="crit.name"></th>
                    </template>
                </tr>
            </thead>
            <tbody>
                <template x-for="(rowCrit, i) in criteria" :key="'r-'+i">
                    <tr class="hover:bg-slate-50/50 transition-colors border-b border-slate-100 last:border-0">
                        <td class="p-3 font-bold text-slate-700 border-r border-slate-100" x-text="rowCrit.id" :title="rowCrit.name"></td>
                        <template x-for="(colCrit, j) in criteria" :key="'c-'+j">
                            <td class="p-2 text-center">
                                <template x-if="i === j">
                                    <div class="px-3 py-2 bg-slate-100 text-slate-400 rounded-lg text-xs font-bold border border-slate-200 select-none cursor-not-allowed">
                                        NO (Locked)
                                    </div>
                                </template>
                                <template x-if="i !== j">
                                    <select 
                                        x-model="experts[activeExpert].matrix[i][j]"
                                        @change="updateCompletion(); calculateMatrix()"
                                        :class="experts[activeExpert].matrix[i][j] !== 'NO' ? 'bg-indigo-50 border-indigo-200 text-indigo-700' : 'bg-white border-slate-200 text-slate-600'"
                                        class="w-full text-xs font-semibold rounded-lg border px-2 py-2 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none transition-colors cursor-pointer text-center appearance-none shadow-sm">
                                        <option value="NO">Equal</option>
                                        <option value="VL">Slight</option>
                                        <option value="L">Moderate</option>
                                        <option value="H">Strong</option>
                                        <option value="VH">Extreme</option>
                                    </select>
                                </template>
                            </td>
                        </template>
                    </tr>
                </template>
            </tbody>
        </table>
    </div>
</div>
