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
        <div class="flex flex-wrap gap-2 mb-4 items-center">
            <template x-for="(exp, idx) in experts" :key="idx">
                <div class="flex items-center group relative">
                    <input type="text" x-model="exp.name" @change="calculateMatrix()"
                        :class="activeExpert === idx ? 'bg-indigo-600 text-white shadow-md' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'"
                        class="px-4 py-2 rounded-l-lg text-sm font-medium transition-all w-28 md:w-32 focus:outline-none focus:ring-2 focus:ring-indigo-300 text-center cursor-pointer"
                        @click="activeExpert = idx" >
                    <button @click="removeExpert(idx)" title="Remove Expert"
                        :class="activeExpert === idx ? 'bg-indigo-700 text-white hover:bg-red-500' : 'bg-slate-200 text-slate-500 hover:bg-red-500 hover:text-white'"
                        class="px-2 py-2 rounded-r-lg transition-colors border-l border-white/20">
                        <i data-lucide="x" class="w-4 h-4"></i>
                    </button>
                </div>
            </template>
            <button @click="addExpert()" class="flex items-center gap-1 px-3 py-2 bg-emerald-50 text-emerald-600 hover:bg-emerald-100 rounded-lg text-sm font-bold border border-emerald-200 transition-colors">
                <i data-lucide="plus" class="w-4 h-4"></i> Add
            </button>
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

    <!-- Criteria Information Guide -->
    <div class="p-6 bg-slate-50/50 border-t border-slate-200">
        <h4 class="text-sm font-bold text-slate-800 mb-2">Keterangan Faktor Kunci (Variabel Penentu)</h4>
        <p class="text-xs text-slate-600 mb-5 leading-relaxed">
            Ketujuh akronim tersebut (REG, IKL, INF, TEK, LOG, LEM, PAS) adalah Faktor Kunci (Variabel Penentu) dalam ekosistem Tata Kelola Pergaraman Nasional Indonesia. Dalam rancangan aplikasi Decision Support System (DSS) yang kita bangun, ketujuh faktor ini digunakan sebagai pengganti kriteria asli dari paper CrowdRE agar perhitungan matriks Fuzzy DEMATEL-ANP sepenuhnya bekerja dalam konteks riil kebijakan komoditas pergaraman di Indonesia.
        </p>
        
        <div class="grid grid-cols-1 md:grid-cols-2 gap-x-8 gap-y-4 text-xs text-slate-600">
            <div class="space-y-4">
                <p><strong>1. REG (Regulasi & Kebijakan Impor)</strong><br>
                Faktor hulu yang mengatur tata niaga garam nasional. Variabel ini mencakup kebijakan penetapan kuota impor garam untuk kebutuhan industri (seperti industri Chlor Alkali Plant/CAP, farmasi, dan perminyakan), regulasi Harga Pembelian Pemerintah (HPP) untuk melindungi petambak lokal, serta sinkronisasi izin lintas kementerian (KKP, Kemenperin, dan Kemendag).</p>
                
                <p><strong>2. IKL (Faktor Iklim & Cuaca)</strong><br>
                Variabel eksternal alamiah yang menentukan keberhasilan produksi garam rakyat. Ini mengukur tingkat kerentanan variabilitas produksi akibat anomali iklim, seperti fenomena kemarau basah (La Niña) yang memperpendek masa penguapan air laut dan mengganggu siklus meja kristalisasi.</p>
                
                <p><strong>3. INF (Infrastruktur & Gudang Garam Nasional)</strong><br>
                Ketersediaan aset fisik pendukung di sentra-sentra produksi pergaraman (seperti Madura, Jawa Timur, Jawa Tengah, dan NTB). Variabel ini mencakup kapasitas dan sebaran Gudang Garam Nasional (GGN) untuk penyimpanan cadangan, aksesibilitas jalan bagi truk angkut, serta ketersediaan pelabuhan muat yang memadai.</p>

                <p><strong>4. TEK (Teknologi & Standardisasi Hulu)</strong><br>
                Tingkat adopsi teknologi produksi pada petambak garam rakyat untuk meningkatkan kualitas produk. Ini mencakup penggunaan terpal geomembran (HDPE) pada meja kristalisasi, penerapan mekanisasi/pompa, optimalisasi lahan terintegrasi (seperti metode salt tunnel), serta kapasitas pemurnian untuk mengejar standar kualitas kadar NaCl > 97% agar dapat masuk ke pasar industri.</p>
            </div>
            
            <div class="space-y-4 flex flex-col">
                <p><strong>5. LOG (Efisiensi Logistik & Distribusi)</strong><br>
                Rantai pasok transportasi dari produsen ke konsumen. Indonesia menghadapi tantangan berat di sektor ini karena adanya spatial mismatch: mayoritas sentra produksi garam rakyat berada di Jawa Timur, Madura, dan NTT, sedangkan industri pengguna berskala besar mendominasi di wilayah barat (Jawa Barat dan Banten). Faktor ini mengukur tingginya biaya logistik pengiriman domestik.</p>
                
                <p><strong>6. LEM (Kelembagaan & Koperasi)</strong><br>
                Kapasitas sosial-ekonomi di tingkat petambak. Ini menilai kekuatan organisasi Kelompok Usaha Garam (KUG) atau koperasi garam dalam posisi tawar harga, pengelolaan modal, kemudahan akses skema pembiayaan, serta pola kemitraan dengan BUMN (PT Garam) maupun korporasi swasta sebagai penyerap (offtaker) hasil panen.</p>
                
                <p><strong>7. PAS (Penyerapan Pasar Industri Hilir)</strong><br>
                Daya tampung sektor manufaktur terhadap garam lokal. Faktor ini menganalisis kesiapan industri pengguna (seperti industri makanan-minuman, tekstil, penyamakan kulit, dan kimia jenuh) untuk menyerap pasokan garam domestik serta menilai efektivitas kebijakan substitusi impor di sektor hilir.</p>
                
                <div class="mt-auto pt-4">
                    <div class="p-3 bg-indigo-50/50 border border-indigo-100 rounded-lg text-indigo-700 leading-relaxed">
                        <strong class="font-bold flex items-center gap-1.5 mb-1"><i data-lucide="info" class="w-4 h-4"></i> Catatan Sistem</strong>
                        Di dalam aplikasi web ini, ketujuh kode ini bertindak sebagai pengidentifikasi unik (unique identifiers) pada database dan matriks matematika. Saat pakar mengisi matriks, mereka akan menilai hubungan timbal balik langsung antar kode ini (misalnya: sejauh mana dampak REG terhadap peningkatan TEK atau kestabilan PAS).
                    </div>
                </div>
            </div>
        </div>
    </div>
</div>
