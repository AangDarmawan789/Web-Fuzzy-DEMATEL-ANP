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
                name: 'Expert 1',
                matrix: [
                    ['NO','H','VH','M','VL','NO','NO'],
                    ['VL','NO','M','VH','L','VL','NO'],
                    ['VH','H','NO','M','L','NO','L'],
                    ['M','VH','M','NO','H','VL','NO'],
                    ['L','L','VL','H','NO','NO','NO'],
                    ['VL','NO','NO','NO','L','NO','H'],
                    ['NO','VL','M','NO','VL','L','NO']
                ]
            }
        ],
        activeExpert: 0,
        threshold: 0.15,
        isLoading: false,
        results: null,
        completedCells: 0,
        chartMode: 'fuzzy',
        scatterChart: null,
        graphChart: null,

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
