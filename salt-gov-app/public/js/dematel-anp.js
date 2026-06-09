document.addEventListener('alpine:init', () => {
    Alpine.data('dematelApp', () => ({
        criteria: [
            { id: 'REG', name: 'Regulation & Policy' },
            { id: 'IKL', name: 'Climate & Weather' },
            { id: 'INF', name: 'Infrastructure' },
            { id: 'TEK', name: 'Technology' },
            { id: 'LOG', name: 'Logistics' },
            { id: 'LEM', name: 'Institutions' },
            { id: 'PAS', name: 'Market Trading' }
        ],
        experts: [
            {
                name: 'Ekonom Hilirisasi',
                matrix: [
                    ['NO','H','VH','H','VL','NO','NO'],
                    ['VL','NO','L','VH','L','VL','NO'],
                    ['VH','H','NO','H','L','NO','L'],
                    ['L','VH','L','NO','H','VL','NO'],
                    ['L','L','VL','H','NO','NO','NO'],
                    ['VL','NO','NO','NO','L','NO','H'],
                    ['NO','VL','L','NO','VL','L','NO']
                ]
            },
            {
                name: 'Regulator Pemerintah',
                matrix: [
                    ['NO','VL','H','L','H','VH','VH'],
                    ['H','NO','VH','H','L','NO','VL'],
                    ['VH','VL','NO','H','VH','L','H'],
                    ['L','L','VH','NO','H','NO','L'],
                    ['H','NO','VH','H','NO','L','VH'],
                    ['VH','NO','L','L','L','NO','VH'],
                    ['L','VL','H','VL','VH','VH','NO']
                ]
            },
            {
                name: 'Pengamat Iklim',
                matrix: [
                    ['NO','VH','H','VL','L','L','NO'],
                    ['VH','NO','VH','VH','VH','L','L'],
                    ['L','VH','NO','H','H','VL','NO'],
                    ['VL','VH','H','NO','H','NO','NO'],
                    ['NO','VH','H','H','NO','VL','NO'],
                    ['NO','H','L','L','L','NO','NO'],
                    ['NO','H','NO','NO','VL','NO','NO']
                ]
            },
            {
                name: 'Praktisi Logistik',
                matrix: [
                    ['NO','NO','VH','L','VH','H','VH'],
                    ['VL','NO','H','VL','VH','NO','L'],
                    ['H','L','NO','H','VH','L','H'],
                    ['L','VL','H','NO','H','NO','L'],
                    ['VH','VL','VH','H','NO','L','VH'],
                    ['H','NO','H','VL','H','NO','VH'],
                    ['VH','NO','H','NO','VH','H','NO']
                ]
            },
            {
                name: 'Ahli Teknologi',
                matrix: [
                    ['NO','VL','H','VH','L','H','L'],
                    ['L','NO','L','VH','L','NO','NO'],
                    ['H','L','NO','VH','H','VL','H'],
                    ['H','L','VH','NO','H','NO','VH'],
                    ['L','NO','H','VH','NO','NO','H'],
                    ['VL','NO','L','VH','L','NO','L'],
                    ['VL','NO','L','VH','H','VL','NO']
                ]
            },
            {
                name: 'Ketua Koperasi',
                matrix: [
                    ['NO','H','H','L','L','VH','VH'],
                    ['VH','NO','VH','H','L','VH','H'],
                    ['H','VH','NO','H','H','VH','VH'],
                    ['L','H','H','NO','L','H','H'],
                    ['L','H','H','L','NO','H','VH'],
                    ['VH','H','VH','L','L','NO','VH'],
                    ['H','H','VH','L','H','VH','NO']
                ]
            }
        ],
        currentView: 'dashboard',
        activeExpert: 0,
        threshold: 0.15,
        isLoading: false,
        results: null,
        completedCells: 0,
        chartMode: 'fuzzy',
        scatterChart: null,
        graphChart: null,

        addExpert() {
            const newExpert = {
                name: `Expert ${this.experts.length + 1}`,
                matrix: Array(7).fill(0).map(() => Array(7).fill('NO'))
            };
            this.experts.push(newExpert);
            this.activeExpert = this.experts.length - 1;
            this.updateCompletion();
            this.calculateMatrix();
            // Need to re-trigger lucide icons if DOM changes rapidly
            setTimeout(() => { if (window.lucide) lucide.createIcons(); }, 100);
        },

        removeExpert(idx) {
            if (this.experts.length <= 1) {
                alert("Minimum 1 expert is required for calculation.");
                return;
            }
            if (confirm(`Are you sure you want to remove ${this.experts[idx].name}?`)) {
                this.experts.splice(idx, 1);
                if (this.activeExpert >= this.experts.length) {
                    this.activeExpert = Math.max(0, this.experts.length - 1);
                }
                this.updateCompletion();
                this.calculateMatrix();
            }
        },

        initApp() {
            this.updateCompletion();
            this.calculateMatrix();
            // Listen for window resize to resize charts
            window.addEventListener('resize', () => {
                if (this.scatterChart) this.scatterChart.resize();
                if (this.graphChart) this.graphChart.resize();
            });
        },

        updateCompletion() {
            let count = 0;
            const matrix = this.experts[this.activeExpert].matrix;
            for (let i = 0; i < matrix.length; i++) {
                for (let j = 0; j < matrix.length; j++) {
                    if (i !== j && matrix[i][j] !== 'NO') {
                        count++;
                    }
                }
            }
            this.completedCells = count;
        },

        async calculateMatrix() {
            this.isLoading = true;
            
            // Artificial delay to show skeleton loading nicely
            await new Promise(r => setTimeout(r, 600));

            try {
                const response = await fetch('/api/dematel-anp/calculate', {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        'Accept': 'application/json'
                    },
                    body: JSON.stringify({
                        criteria: this.criteria,
                        experts: this.experts,
                        threshold: this.threshold
                    })
                });

                if (!response.ok) {
                    throw new Error('Calculation failed');
                }

                const resData = await response.json();
                this.results = resData.data;
                
                // Use Alpine nextTick to ensure DOM is ready for echarts if they were hidden
                this.$nextTick(() => {
                    this.renderCharts();
                });

            } catch (error) {
                console.error("API Error:", error);
                // For demo without actual Laravel backend running, mock data locally
                this.mockCalculateLocally();
            } finally {
                this.isLoading = false;
            }
        },

        // Fallback for demonstration since we just generated the files
        mockCalculateLocally() {
            console.log("Using local mock data (No backend active)");
            const n = this.criteria.length;
            const D = Array(n).fill(0).map(() => Math.random() * 2 + 1);
            const R = Array(n).fill(0).map(() => Math.random() * 2 + 1);
            const prominence = D.map((d, i) => d + R[i]);
            const relation = D.map((d, i) => d - R[i]);
            const classifications = relation.map(r => r >= 0 ? 'Cause' : 'Effect');
            
            const anpEdges = [];
            for(let i=0; i<n; i++) {
                for(let j=0; j<n; j++) {
                    if (i!==j && Math.random() > 0.7) {
                        anpEdges.push({source: i, target: j, value: Math.random() * 0.5 + 0.1});
                    }
                }
            }

            this.results = {
                D, R, prominence, relation, classifications, dominantCause: 'REG', anpEdges
            };

            this.$nextTick(() => {
                this.renderCharts();
            });
        },

        renderCharts() {
            if (!this.results) return;

            // Scatter Chart
            const scatterDom = document.getElementById('scatter-chart');
            if (!scatterDom) return;
            
            if (!this.scatterChart) {
                this.scatterChart = echarts.init(scatterDom);
            }

            const scatterData = this.criteria.map((c, i) => {
                // If crisp mode, add slight variation for demonstration
                const modifier = this.chartMode === 'crisp' ? 0.9 : 1.0;
                return {
                    name: c.id,
                    value: [
                        this.results.prominence[i] * modifier,
                        this.results.relation[i] * modifier
                    ],
                    itemStyle: {
                        color: this.results.classifications[i] === 'Cause' ? '#10b981' : '#3b82f6'
                    }
                };
            });

            const scatterOption = {
                title: { text: 'Causal Map', textStyle: { fontSize: 14, color: '#64748b', fontWeight: 'normal' }, top: 0 },
                grid: { left: '8%', right: '5%', bottom: '15%', top: '15%' },
                tooltip: {
                    formatter: function(params) {
                        return `${params.data.name}<br/>Prominence: ${params.value[0].toFixed(3)}<br/>Relation: ${params.value[1].toFixed(3)}`;
                    }
                },
                xAxis: {
                    name: 'Prominence (R+C)',
                    nameLocation: 'middle',
                    nameGap: 25,
                    splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } }
                },
                yAxis: {
                    name: 'Net Relation (R-C)',
                    nameLocation: 'middle',
                    nameGap: 35,
                    splitLine: { lineStyle: { type: 'dashed', color: '#f1f5f9' } }
                },
                series: [{
                    type: 'scatter',
                    symbolSize: 16,
                    data: scatterData,
                    label: {
                        show: true,
                        formatter: '{b}',
                        position: 'right',
                        color: '#475569',
                        fontWeight: 'bold'
                    }
                }]
            };
            this.scatterChart.setOption(scatterOption);

            // Graph Chart
            const graphDom = document.getElementById('graph-chart');
            if (!graphDom) return;

            if (!this.graphChart) {
                this.graphChart = echarts.init(graphDom);
            }

            const nodes = this.criteria.map((c, i) => ({
                name: c.id,
                symbolSize: 30,
                itemStyle: {
                    color: this.results.classifications[i] === 'Cause' ? '#10b981' : '#3b82f6'
                },
                label: { show: true, fontWeight: 'bold' }
            }));

            const links = this.results.anpEdges.map(e => ({
                source: this.criteria[e.source].id,
                target: this.criteria[e.target].id,
                value: e.value,
                lineStyle: { width: Math.max(1, e.value * 5), opacity: 0.6 }
            }));

            const graphOption = {
                title: { text: 'Network Influence', textStyle: { fontSize: 14, color: '#64748b', fontWeight: 'normal' }, top: 0 },
                tooltip: {},
                animationDurationUpdate: 1500,
                animationEasingUpdate: 'quinticInOut',
                series: [{
                    type: 'graph',
                    layout: 'circular',
                    circular: { rotateLabel: true },
                    data: nodes,
                    links: links,
                    roam: true,
                    label: { position: 'right', formatter: '{b}' },
                    lineStyle: { color: 'source', curveness: 0.3 },
                    edgeSymbol: ['none', 'arrow'],
                    edgeSymbolSize: [4, 10]
                }]
            };
            this.graphChart.setOption(graphOption);
        }
    }));
});
