/**
 * app.js - Main Application Controller
 * Handles UI interactions, state management, and updates views.
 */

// Initialize default state
let state = {
  activeStep: 1,
  criteria: [],
  experts: [],
  currentExpertIndex: 0,
  threshold: 0.15,
  pairwiseInputs: {}, // Key: "source-target", Value: numeric scale (-9 to 9)
  activeMatrixView: 'unweighted', // 'unweighted', 'weighted', 'limit'
  causalChart: null,
  weightsChart: null
};

// DOM Elements
const elements = {
  // Wizard Nav
  wizardNav: document.getElementById('wizard-nav'),
  progressLabel: document.getElementById('wizard-progress-label'),
  btnPrev: document.getElementById('btn-prev'),
  btnNext: document.getElementById('btn-next'),
  
  // Step Sections
  steps: [
    document.getElementById('step-1'),
    document.getElementById('step-2'),
    document.getElementById('step-3'),
    document.getElementById('step-4'),
    document.getElementById('step-5'),
    document.getElementById('step-6')
  ],
  
  // Preset select
  presetSelect: document.getElementById('preset-select'),
  
  // Step 1: Criteria
  critCode: document.getElementById('crit-code'),
  critName: document.getElementById('crit-name'),
  critDesc: document.getElementById('crit-desc'),
  addCritBtn: document.getElementById('add-crit-btn'),
  criteriaContainer: document.getElementById('criteria-container'),
  
  // Step 2: Expert opinions
  expertTabs: document.getElementById('expert-tabs'),
  expertMatrixTable: document.getElementById('expert-matrix-table'),
  addExpertBtn: document.getElementById('add-expert-btn'),
  removeExpertBtn: document.getElementById('remove-expert-btn'),
  
  // Step 3: DEMATEL
  dematelThreshold: document.getElementById('dematel-threshold'),
  thresholdVal: document.getElementById('threshold-val'),
  dematelClassificationContainer: document.getElementById('dematel-classification-container'),
  totalRelationTable: document.getElementById('total-relation-table'),
  
  // Step 4: ANP Pairwise
  pairwiseContainer: document.getElementById('pairwise-container'),
  
  // Step 5: Supermatrix
  supermatrixTable: document.getElementById('supermatrix-table'),
  supermatrixToggles: document.querySelectorAll('.supermatrix-view-toggle .pill-btn'),
  convergenceStatusLabel: document.getElementById('convergence-status-label'),
  convergenceBadge: document.getElementById('convergence-badge'),
  
  // Step 6: Final Weights
  finalWeightsBarList: document.getElementById('final-weights-bar-list'),
  btnResetAll: document.getElementById('btn-reset-all'),
  btnExportReport: document.getElementById('btn-export-report')
};

// Initialize Application
document.addEventListener('DOMContentLoaded', () => {
  initPresets();
  setupEventListeners();
  loadPreset(DataPresets[0].id); // Load the first preset by default
  updateUI();
  lucide.createIcons();
});

// Setup Presets Dropdown
function initPresets() {
  elements.presetSelect.innerHTML = '';
  DataPresets.forEach(preset => {
    const option = document.createElement('option');
    option.value = preset.id;
    option.textContent = preset.name;
    elements.presetSelect.appendChild(option);
  });
}

// Load Preset Data
function loadPreset(presetId) {
  const preset = DataPresets.find(p => p.id === presetId);
  if (!preset) return;

  state.criteria = preset.criteria.map(c => ({...c}));
  state.experts = preset.experts.map(exp => ({
    name: exp.name,
    matrix: exp.matrix.map(row => [...row])
  }));
  state.currentExpertIndex = 0;
  
  // Default values
  state.threshold = 0.15;
  elements.dematelThreshold.value = 0.15;
  elements.thresholdVal.textContent = '0.150';
  state.pairwiseInputs = {};

  // Build pairwise preset values if exist
  const n = state.criteria.length;
  for (let i = 0; i < n; i++) {
    for (let j = 0; j < n; j++) {
      if (i !== j) {
        // Just fill some default mock inputs
        const val = preset.anpPairwisePreset ? (preset.anpPairwisePreset[i][j] || 1) : 1;
        // Convert scale 1-9 to -9 to 9
        let sliderVal = 0;
        if (val > 1) {
          sliderVal = Math.round(val - 1);
        } else if (val < 1 && val > 0) {
          sliderVal = Math.round(-(1/val - 1));
        }
        state.pairwiseInputs[`${state.criteria[i].id}-${state.criteria[j].id}`] = sliderVal;
      }
    }
  }

  state.activeStep = 1;
  updateUI();
}

// Event Listeners
function setupEventListeners() {
  // Preset selection
  elements.presetSelect.addEventListener('change', (e) => {
    loadPreset(e.target.value);
  });

  // Wizard footer buttons
  elements.btnPrev.addEventListener('click', () => navigateStep(-1));
  elements.btnNext.addEventListener('click', () => navigateStep(1));

  // Step indicator nodes
  elements.wizardNav.addEventListener('click', (e) => {
    const indicator = e.target.closest('.wizard-step-indicator');
    if (indicator) {
      const step = parseInt(indicator.dataset.step);
      // Validate that we have criteria to navigate beyond step 1
      if (step > 1 && state.criteria.length < 3) {
        alert("Please add at least 3 criteria first.");
        return;
      }
      state.activeStep = step;
      updateUI();
    }
  });

  // Step 1: Add Criterion
  elements.addCritBtn.addEventListener('click', () => {
    const code = elements.critCode.value.trim().toUpperCase();
    const name = elements.critName.value.trim();
    const desc = elements.critDesc.value.trim();

    if (!code || !name) {
      alert("Please provide both Criterion ID (e.g. C1) and Name.");
      return;
    }

    if (state.criteria.some(c => c.id === code)) {
      alert("A criterion with this ID already exists.");
      return;
    }

    state.criteria.push({ id: code, name, desc });
    
    // Auto-update expert matrices to account for the new criterion
    state.experts.forEach(exp => {
      // Add column
      exp.matrix.forEach(row => row.push('NO'));
      // Add row
      const newRow = Array(state.criteria.length).fill('NO');
      exp.matrix.push(newRow);
    });

    elements.critCode.value = `C${state.criteria.length + 1}`;
    elements.critName.value = '';
    elements.critDesc.value = '';
    
    renderCriteriaList();
  });

  // Step 2: Add Expert
  elements.addExpertBtn.addEventListener('click', () => {
    const name = prompt("Enter Expert Name:", `Expert ${state.experts.length + 1}`);
    if (!name) return;
    
    const n = state.criteria.length;
    const matrix = [];
    for (let i = 0; i < n; i++) {
      matrix[i] = Array(n).fill('NO');
    }
    
    state.experts.push({ name, matrix });
    state.currentExpertIndex = state.experts.length - 1;
    renderExpertMatrix();
  });

  // Step 2: Remove Expert
  elements.removeExpertBtn.addEventListener('click', () => {
    if (state.experts.length <= 1) {
      alert("At least one expert evaluation is required.");
      return;
    }
    if (confirm(`Remove expert "${state.experts[state.currentExpertIndex].name}"?`)) {
      state.experts.splice(state.currentExpertIndex, 1);
      state.currentExpertIndex = Math.max(0, state.currentExpertIndex - 1);
      renderExpertMatrix();
    }
  });

  // Step 3: Threshold Slider
  elements.dematelThreshold.addEventListener('input', (e) => {
    state.threshold = parseFloat(e.target.value);
    elements.thresholdVal.textContent = state.threshold.toFixed(3);
    calculateDematel();
    renderDematelOutputs();
  });

  // Step 5: Supermatrix Toggles
  elements.supermatrixToggles.forEach(btn => {
    btn.addEventListener('click', (e) => {
      elements.supermatrixToggles.forEach(b => b.classList.remove('active'));
      e.target.classList.add('active');
      state.activeMatrixView = e.target.dataset.matrixType;
      renderSupermatrix();
    });
  });

  // Step 6 Actions
  elements.btnResetAll.addEventListener('click', () => {
    if (confirm("Reset everything and start over?")) {
      loadPreset(elements.presetSelect.value);
    }
  });

  elements.btnExportReport.addEventListener('click', () => {
    window.print();
  });
}

// Wizard Step Navigation
function navigateStep(direction) {
  const targetStep = state.activeStep + direction;
  
  if (targetStep < 1 || targetStep > 6) return;
  if (state.criteria.length < 3) {
    alert("Please ensure you have at least 3 criteria defined before starting calculations.");
    return;
  }

  state.activeStep = targetStep;
  updateUI();
}

// Primary UI Update Hub
function updateUI() {
  // Update step indicators
  const indicators = elements.wizardNav.querySelectorAll('.wizard-step-indicator');
  indicators.forEach(ind => {
    const step = parseInt(ind.dataset.step);
    ind.classList.remove('active', 'completed');
    if (step === state.activeStep) {
      ind.classList.add('active');
    } else if (step < state.activeStep) {
      ind.classList.add('completed');
    }
  });

  // Toggle step sections
  elements.steps.forEach((sec, idx) => {
    sec.classList.remove('active');
    if (idx + 1 === state.activeStep) {
      sec.classList.add('active');
    }
  });

  // Update navigation button states
  elements.btnPrev.disabled = state.activeStep === 1;
  if (state.activeStep === 6) {
    elements.btnNext.innerHTML = 'Finish <i data-lucide="check"></i>';
    elements.btnNext.classList.replace('btn-primary', 'btn-success');
    elements.btnNext.disabled = true; // Complete
  } else {
    elements.btnNext.innerHTML = 'Next <i data-lucide="arrow-right"></i>';
    elements.btnNext.classList.replace('btn-success', 'btn-primary');
    elements.btnNext.disabled = false;
  }
  
  elements.progressLabel.textContent = `Step ${state.activeStep} of 6`;

  // Render content depending on active step
  if (state.activeStep === 1) {
    renderCriteriaList();
    elements.critCode.value = `C${state.criteria.length + 1}`;
  } else if (state.activeStep === 2) {
    // If experts not initialized, build matching matrices
    if (state.experts.length === 0) {
      const n = state.criteria.length;
      const initialMatrix = [];
      for (let i = 0; i < n; i++) {
        initialMatrix[i] = Array(n).fill('NO');
      }
      state.experts.push({ name: 'Expert 1', matrix: initialMatrix });
    }
    renderExpertMatrix();
  } else if (state.activeStep === 3) {
    calculateDematel();
    renderDematelOutputs();
  } else if (state.activeStep === 4) {
    renderPairwiseSliders();
  } else if (state.activeStep === 5) {
    calculateANPSupermatrices();
    renderSupermatrix();
  } else if (state.activeStep === 6) {
    calculateANPSupermatrices();
    renderFinalWeights();
  }

  lucide.createIcons();
}

/* =========================================================================
   STEP 1: CRITERIA MANAGEMENT
   ========================================================================= */
function renderCriteriaList() {
  elements.criteriaContainer.innerHTML = '';
  
  if (state.criteria.length === 0) {
    elements.criteriaContainer.innerHTML = `
      <p style="text-align: center; color: var(--text-muted); font-size: 0.9rem; padding: 2rem;">
        No criteria defined yet. Use the form above to add criteria or select a pre-loaded Case Study.
      </p>
    `;
    return;
  }

  state.criteria.forEach((crit, index) => {
    const item = document.createElement('div');
    item.className = 'criteria-item';
    item.innerHTML = `
      <div class="criteria-info">
        <span class="criteria-code">${crit.id}</span>
        <span class="criteria-title">${crit.name}</span>
        <span class="criteria-desc">${crit.desc || 'No description provided.'}</span>
      </div>
      <button class="btn-icon delete-crit" data-index="${index}">
        <i data-lucide="trash-2" style="width: 18px; height: 18px;"></i>
      </button>
    `;
    elements.criteriaContainer.appendChild(item);
  });

  // Attach delete click listeners
  elements.criteriaContainer.querySelectorAll('.delete-crit').forEach(btn => {
    btn.addEventListener('click', (e) => {
      const index = parseInt(e.currentTarget.dataset.index);
      const critId = state.criteria[index].id;
      
      if (confirm(`Are you sure you want to delete criterion ${critId}?`)) {
        state.criteria.splice(index, 1);
        
        // Update matrices of all experts
        state.experts.forEach(exp => {
          // Remove row
          exp.matrix.splice(index, 1);
          // Remove col
          exp.matrix.forEach(row => row.splice(index, 1));
        });

        // Clean pairwise inputs related to deleted criterion
        Object.keys(state.pairwiseInputs).forEach(key => {
          if (key.includes(critId)) {
            delete state.pairwiseInputs[key];
          }
        });

        renderCriteriaList();
      }
    });
  });

  lucide.createIcons();
}

/* =========================================================================
   STEP 2: EXPERT OPINIONS MATRIX
   ========================================================================= */
function renderExpertMatrix() {
  // 1. Draw expert selection tabs
  elements.expertTabs.innerHTML = '';
  state.experts.forEach((exp, index) => {
    const tab = document.createElement('button');
    tab.className = `tab-btn ${index === state.currentExpertIndex ? 'active' : ''}`;
    tab.textContent = exp.name;
    tab.addEventListener('click', () => {
      state.currentExpertIndex = index;
      renderExpertMatrix();
    });
    elements.expertTabs.appendChild(tab);
  });

  // 2. Draw table headers and grid cells
  const table = elements.expertMatrixTable;
  table.innerHTML = '';

  const n = state.criteria.length;
  if (n === 0) return;

  // Header Row
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headerRow.appendChild(document.createElement('th')); // Empty corner header
  state.criteria.forEach(crit => {
    const th = document.createElement('th');
    th.textContent = crit.id;
    th.title = crit.name;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Table Body Rows
  const tbody = document.createElement('tbody');
  const activeExpert = state.experts[state.currentExpertIndex];

  state.criteria.forEach((rowCrit, rIdx) => {
    const row = document.createElement('tr');
    
    // Row label header
    const labelCell = document.createElement('td');
    labelCell.className = 'header-col';
    labelCell.textContent = rowCrit.id;
    labelCell.title = rowCrit.name;
    row.appendChild(labelCell);

    // Matrix input dropdowns
    state.criteria.forEach((colCrit, cIdx) => {
      const td = document.createElement('td');
      
      if (rIdx === cIdx) {
        // Diagonals have no self-influence
        td.innerHTML = `<select class="cell-select disabled" disabled><option>NO</option></select>`;
      } else {
        // Dropdown menu
        const select = document.createElement('select');
        select.className = 'cell-select';
        select.dataset.row = rIdx;
        select.dataset.col = cIdx;

        Object.keys(MathEngine.LinguisticScale).forEach(scaleKey => {
          const opt = document.createElement('option');
          opt.value = scaleKey;
          opt.textContent = scaleKey;
          if (activeExpert.matrix[rIdx][cIdx] === scaleKey) {
            opt.selected = true;
          }
          select.appendChild(opt);
        });

        select.addEventListener('change', (e) => {
          const r = parseInt(e.target.dataset.row);
          const c = parseInt(e.target.dataset.col);
          activeExpert.matrix[r][c] = e.target.value;
        });

        td.appendChild(select);
      }
      row.appendChild(td);
    });

    tbody.appendChild(row);
  });
  table.appendChild(tbody);
}

/* =========================================================================
   STEP 3: FUZZY DEMATEL CALCULATIONS & DIAGRAMS
   ========================================================================= */
function calculateDematel() {
  const n = state.criteria.length;
  if (n < 3) return;

  // 1. Group expert evaluations and convert to TFNs
  const expertTFNs = [];
  state.experts.forEach(exp => {
    const tfnMatrix = [];
    for (let i = 0; i < n; i++) {
      tfnMatrix[i] = [];
      for (let j = 0; j < n; j++) {
        const val = exp.matrix[i][j] || 'NO';
        tfnMatrix[i][j] = MathEngine.LinguisticScale[val].tfn;
      }
    }
    expertTFNs.push(tfnMatrix);
  });

  // 2. Aggregate Fuzzy opinions by averaging Triangles
  const aggregatedFuzzy = [];
  for (let i = 0; i < n; i++) {
    aggregatedFuzzy[i] = [];
    for (let j = 0; j < n; j++) {
      let sumL = 0, sumM = 0, sumU = 0;
      expertTFNs.forEach(tfnM => {
        const [l, m, u] = tfnM[i][j];
        sumL += l;
        sumM += m;
        sumU += u;
      });
      const numExperts = state.experts.length || 1;
      aggregatedFuzzy[i][j] = [sumL / numExperts, sumM / numExperts, sumU / numExperts];
    }
  }

  // 3. Defuzzify TFNs into Crisp Direct Relation Matrix
  const crispDirect = [];
  for (let i = 0; i < n; i++) {
    crispDirect[i] = [];
    for (let j = 0; j < n; j++) {
      if (i === j) {
        crispDirect[i][j] = 0.0;
      } else {
        crispDirect[i][j] = MathEngine.defuzzifyCentroid(aggregatedFuzzy[i][j]);
      }
    }
  }

  // 4. Normalize Crisp Direct Relation Matrix
  const { normalized, factor } = MathEngine.normalizeDirectMatrix(crispDirect);

  // 5. Calculate Total Relation Matrix T
  let totalMatrix;
  try {
    totalMatrix = MathEngine.computeTotalRelationMatrix(normalized);
  } catch (err) {
    console.error("Matrix Inversion Error:", err);
    alert("An error occurred during matrix inversion. Check that criteria influences are not perfectly symmetrical.");
    totalMatrix = normalized; // fallback
  }

  // 6. Compute Prominence (D+R) and Relation (D-R) coordinates
  const coords = MathEngine.computeDematelCoordinates(totalMatrix);

  // Cache results in state
  state.dematelResults = {
    crispDirect,
    normalizedDirect: normalized,
    totalRelation: totalMatrix,
    prominence: coords.prominence,
    relation: coords.relation,
    classifications: coords.classifications,
    D: coords.D,
    R: coords.R
  };
}

function renderDematelOutputs() {
  const results = state.dematelResults;
  if (!results) return;

  const n = state.criteria.length;

  // 1. Render system role classifications (Cause / Effect list)
  elements.dematelClassificationContainer.innerHTML = '';
  state.criteria.forEach((crit, idx) => {
    const prom = results.prominence[idx];
    const rel = results.relation[idx];
    const role = results.classifications[idx];
    
    const card = document.createElement('div');
    card.className = 'card-mini';
    card.innerHTML = `
      <div class="mini-title-info">
        <span class="mini-title">${crit.id} - ${crit.name}</span>
        <span class="mini-subtitle">Prominence (D+R): ${prom.toFixed(3)} | Relation (D-R): ${rel.toFixed(3)}</span>
      </div>
      <span class="badge ${role === 'Cause' ? 'badge-cause' : 'badge-effect'}">${role}</span>
    `;
    elements.dematelClassificationContainer.appendChild(card);
  });

  // 2. Render Total Relation Table with threshold highlight
  const table = elements.totalRelationTable;
  table.innerHTML = '';

  // Table header
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headerRow.appendChild(document.createElement('th'));
  state.criteria.forEach(crit => {
    const th = document.createElement('th');
    th.textContent = crit.id;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Table rows
  const tbody = document.createElement('tbody');
  state.criteria.forEach((rowCrit, rIdx) => {
    const row = document.createElement('tr');
    
    const labelCell = document.createElement('td');
    labelCell.className = 'header-col';
    labelCell.textContent = rowCrit.id;
    row.appendChild(labelCell);

    state.criteria.forEach((colCrit, cIdx) => {
      const td = document.createElement('td');
      const val = results.totalRelation[rIdx][cIdx];
      td.textContent = val.toFixed(3);

      // Highlight cell if exceeds threshold
      if (rIdx !== cIdx && val >= state.threshold) {
        td.style.backgroundColor = 'rgba(79, 70, 229, 0.2)';
        td.style.color = 'var(--secondary-color)';
        td.style.fontWeight = '700';
        td.title = `${rowCrit.id} strongly influences ${colCrit.id}`;
      } else if (rIdx === cIdx) {
        td.style.color = 'var(--text-muted)';
        td.style.opacity = '0.5';
      }
      row.appendChild(td);
    });
    tbody.appendChild(row);
  });
  table.appendChild(tbody);

  // 3. Render Chart.js Causal Cause-Effect Map
  renderCausalScatterPlot();
}

function renderCausalScatterPlot() {
  const ctx = document.getElementById('causalChart').getContext('2d');
  const results = state.dematelResults;
  
  if (state.causalChart) {
    state.causalChart.destroy();
  }

  const datasetPoints = state.criteria.map((crit, idx) => ({
    x: results.prominence[idx],
    y: results.relation[idx],
    label: crit.id,
    fullName: crit.name
  }));

  // Calculate midpoints for dividing quadrants
  const xValues = datasetPoints.map(p => p.x);
  const xMin = Math.min(...xValues) * 0.9;
  const xMax = Math.max(...xValues) * 1.1;
  const yValues = datasetPoints.map(p => p.y);
  const yAbsMax = Math.max(...yValues.map(Math.abs)) * 1.2;

  state.causalChart = new Chart(ctx, {
    type: 'scatter',
    data: {
      datasets: [{
        label: 'Criteria',
        data: datasetPoints,
        backgroundColor: '#6366f1',
        borderColor: '#4f46e5',
        borderWidth: 2,
        pointRadius: 8,
        pointHoverRadius: 11
      }]
    },
    options: {
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            label: (context) => {
              const pt = context.raw;
              return ` ${pt.label}: ${pt.fullName} (Prominence: ${pt.x.toFixed(3)}, Relation: ${pt.y.toFixed(3)})`;
            }
          }
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Prominence (D + R) - System Importance',
            color: '#94a3b8',
            font: { family: 'Outfit', size: 12 }
          },
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: '#94a3b8' },
          min: xMin,
          max: xMax
        },
        y: {
          title: {
            display: true,
            text: 'Relation (D - R) - Net Influence',
            color: '#94a3b8',
            font: { family: 'Outfit', size: 12 }
          },
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: '#94a3b8' },
          min: -yAbsMax,
          max: yAbsMax
        }
      }
    }
  });
}

/* =========================================================================
   STEP 4: FUZZY ANP PAIRWISE MATRIX & INPUT SLIDERS
   ========================================================================= */
function renderPairwiseSliders() {
  const results = state.dematelResults;
  if (!results) return;

  const n = state.criteria.length;
  elements.pairwiseContainer.innerHTML = '';

  let relationshipCount = 0;

  // Scan relationship connections where T_ij >= threshold (and i != j)
  for (let j = 0; j < n; j++) {
    const parentCrit = state.criteria[j];
    // Find all children i that influence parent j
    const influencers = [];
    for (let i = 0; i < n; i++) {
      if (i !== j && results.totalRelation[i][j] >= state.threshold) {
        influencers.push(state.criteria[i]);
      }
    }

    // If there are multiple influencers influencing criterion J, perform pairwise comparisons
    if (influencers.length >= 2) {
      // Build pairwise pairings
      for (let x = 0; x < influencers.length; x++) {
        for (let y = x + 1; y < influencers.length; y++) {
          const critX = influencers[x];
          const critY = influencers[y];
          const key = `${critX.id}-${critY.id}-under-${parentCrit.id}`;
          
          if (state.pairwiseInputs[key] === undefined) {
            state.pairwiseInputs[key] = 0; // Default equals
          }

          relationshipCount++;
          
          const card = document.createElement('div');
          card.className = 'pairwise-card';
          card.innerHTML = `
            <div class="pairwise-header">
              <span>Cluster target: <strong>${parentCrit.id}</strong></span>
              <span class="pairwise-value-display" id="val-${key}">Equal</span>
            </div>
            
            <div style="font-size:0.75rem; text-align:center; color:var(--text-muted);">
              Which has more influence on <strong>${parentCrit.id}</strong>?
            </div>

            <div class="pairwise-slider-row">
              <span class="pairwise-label left" title="${critX.name}">${critX.id}</span>
              <input type="range" class="custom-range pairwise-slider" 
                     id="slider-${key}" data-key="${key}" min="-8" max="8" step="1" 
                     value="${state.pairwiseInputs[key]}">
              <span class="pairwise-label right" title="${critY.name}">${critY.id}</span>
            </div>
          `;
          elements.pairwiseContainer.appendChild(card);
        }
      }
    }
  }

  if (relationshipCount === 0) {
    elements.pairwiseContainer.innerHTML = `
      <div style="grid-column: span 2; text-align: center; color: var(--text-muted); padding: 3rem;">
        <i data-lucide="info" style="width: 48px; height: 48px; stroke-width: 1.5; margin-bottom: 1rem; color: var(--primary-color);"></i>
        <p style="font-size: 1rem; font-weight: 500; color: var(--text-primary);">No network interdependencies detected</p>
        <p style="font-size: 0.85rem; max-width: 400px; margin: 0.5rem auto;">
          The current DEMATEL Influence Threshold (<strong>${state.threshold.toFixed(3)}</strong>) is too high. 
          Please go back to Step 3 and lower the threshold to build active network dependencies.
        </p>
      </div>
    `;
    lucide.createIcons();
    return;
  }

  // Attach slider update hooks
  elements.pairwiseContainer.querySelectorAll('.pairwise-slider').forEach(slider => {
    slider.addEventListener('input', (e) => {
      const k = e.target.dataset.key;
      const val = parseInt(e.target.value);
      state.pairwiseInputs[k] = val;
      
      // Update badge display
      const display = document.getElementById(`val-${k}`);
      if (val === 0) {
        display.textContent = 'Equal';
      } else if (val < 0) {
        // Left is more important
        const rating = Math.abs(val) + 1;
        display.textContent = `L: ${rating}`;
      } else {
        // Right is more important
        const rating = val + 1;
        display.textContent = `R: ${rating}`;
      }
    });

    // Trigger initial display labels
    slider.dispatchEvent(new Event('input'));
  });
}

/* =========================================================================
   STEP 5: ANP SUPERMATRIX COMPUTATION & DISPLAY
   ========================================================================= */
function calculateANPSupermatrices() {
  const n = state.criteria.length;
  if (n < 3) return;

  const totalRelation = state.dematelResults.totalRelation;

  // 1. Build Unweighted Supermatrix W (Size n x n)
  const W_unweighted = [];
  for (let i = 0; i < n; i++) {
    W_unweighted[i] = Array(n).fill(0.0);
  }

  // Fill matrix column by column (a column J represents relative weights of criteria influencing J)
  for (let j = 0; j < n; j++) {
    const parentCrit = state.criteria[j];
    
    // Find all indices that influence J above threshold
    const influencerIndices = [];
    for (let i = 0; i < n; i++) {
      if (i !== j && totalRelation[i][j] >= state.threshold) {
        influencerIndices.push(i);
      }
    }

    if (influencerIndices.length === 0) {
      // If no criteria influence it, distribute weights equally in this column
      for (let i = 0; i < n; i++) {
        W_unweighted[i][j] = 1.0 / n;
      }
    } else if (influencerIndices.length === 1) {
      // Single influencer gets 100% of the weight
      W_unweighted[influencerIndices[0]][j] = 1.0;
    } else {
      // Multiple influencers. Compute pairwise priority vectors
      const numInf = influencerIndices.length;
      const pwMatrix = [];
      for (let x = 0; x < numInf; x++) {
        pwMatrix[x] = Array(numInf).fill(1.0);
      }

      // Populate pairwise comparisons
      for (let x = 0; x < numInf; x++) {
        for (let y = x + 1; y < numInf; y++) {
          const idxX = influencerIndices[x];
          const idxY = influencerIndices[y];
          const critX = state.criteria[idxX];
          const critY = state.criteria[idxY];
          
          const key = `${critX.id}-${critY.id}-under-${parentCrit.id}`;
          const sliderVal = state.pairwiseInputs[key] || 0;

          let val = 1.0;
          if (sliderVal < 0) {
            val = Math.abs(sliderVal) + 1.0; // Left preferred
          } else if (sliderVal > 0) {
            val = 1.0 / (sliderVal + 1.0); // Right preferred
          }

          pwMatrix[x][y] = val;
          pwMatrix[y][x] = 1.0 / val;
        }
      }

      // Compute geometric mean priority vector (highly reliable estimation of eigenvector)
      const geomMeans = [];
      let totalGeom = 0.0;
      for (let x = 0; x < numInf; x++) {
        let prod = 1.0;
        for (let y = 0; y < numInf; y++) {
          prod *= pwMatrix[x][y];
        }
        geomMeans[x] = Math.pow(prod, 1.0 / numInf);
        totalGeom += geomMeans[x];
      }

      // Map back to supermatrix column
      for (let x = 0; x < numInf; x++) {
        const priority = totalGeom === 0 ? 1 / numInf : geomMeans[x] / totalGeom;
        W_unweighted[influencerIndices[x]][j] = priority;
      }
    }
  }

  // 2. Compute Weighted Supermatrix (Stochastic columns)
  // Since we already normalized the priority vector per column, the columns of the unweighted supermatrix sum to 1.
  // In more complex hierarchy models, the unweighted supermatrix is multiplied by cluster weights.
  // In simple network models, unweighted and weighted matrices are identical, or column normalized.
  const W_weighted = MathEngine.columnNormalize(W_unweighted);

  // 3. Compute Limit Supermatrix power convergence
  const { limitMatrix, weights, iterations, converged } = MathEngine.convergeSupermatrix(W_weighted);

  // Cache outcomes in state
  state.anpResults = {
    unweighted: W_unweighted,
    weighted: W_weighted,
    limit: limitMatrix,
    weights,
    iterations,
    converged
  };
}

function renderSupermatrix() {
  const results = state.anpResults;
  if (!results) return;

  const n = state.criteria.length;
  const matrixData = results[state.activeMatrixView];

  // Update convergence status label
  if (results.converged) {
    elements.convergenceStatusLabel.innerHTML = `Power iteration reached limiting convergence in <strong>${results.iterations}</strong> cycles.`;
    elements.convergenceBadge.className = 'badge badge-cause';
    elements.convergenceBadge.textContent = 'Converged';
  } else {
    elements.convergenceStatusLabel.innerHTML = `Power iterations ended without converging (max limit).`;
    elements.convergenceBadge.className = 'badge badge-effect';
    elements.convergenceBadge.textContent = 'Incomplete';
  }

  // Build matrix tables
  const table = elements.supermatrixTable;
  table.innerHTML = '';

  // Headers
  const thead = document.createElement('thead');
  const headerRow = document.createElement('tr');
  headerRow.appendChild(document.createElement('th'));
  state.criteria.forEach(crit => {
    const th = document.createElement('th');
    th.textContent = crit.id;
    headerRow.appendChild(th);
  });
  thead.appendChild(headerRow);
  table.appendChild(thead);

  // Body Rows
  const tbody = document.createElement('tbody');
  state.criteria.forEach((rowCrit, rIdx) => {
    const row = document.createElement('tr');
    
    const labelCell = document.createElement('td');
    labelCell.className = 'header-col';
    labelCell.textContent = rowCrit.id;
    row.appendChild(labelCell);

    state.criteria.forEach((colCrit, cIdx) => {
      const td = document.createElement('td');
      const val = matrixData[rIdx][cIdx] || 0;
      td.textContent = val.toFixed(4);
      
      if (val > 0) {
        // Soft background glow for non-zero weights
        td.style.color = 'var(--text-primary)';
      } else {
        td.style.color = 'var(--text-muted)';
        td.style.opacity = '0.4';
      }

      row.appendChild(td);
    });
    tbody.appendChild(row);
  });
  table.appendChild(tbody);
}

/* =========================================================================
   STEP 6: FINAL GLOBAL PRIORITY WEIGHTS
   ========================================================================= */
function renderFinalWeights() {
  const results = state.anpResults;
  if (!results) return;

  const n = state.criteria.length;
  
  // Combine weights with criteria and rank
  const rankedWeights = state.criteria.map((crit, idx) => ({
    ...crit,
    weight: results.weights[idx]
  })).sort((a, b) => b.weight - a.weight);

  // 1. Render progress bars ranked list
  elements.finalWeightsBarList.innerHTML = '';
  rankedWeights.forEach((crit, index) => {
    const percentage = crit.weight * 100;
    const row = document.createElement('div');
    row.className = 'weight-row-item';
    row.innerHTML = `
      <div class="weight-row-meta">
        <span class="weight-row-name">
          <span style="color:var(--text-muted); font-size:0.8rem; font-weight:700;">#${index + 1}</span>
          <strong>${crit.id}</strong> - ${crit.name}
        </span>
        <span class="weight-row-percentage">${percentage.toFixed(2)}%</span>
      </div>
      <div class="progress-bar-track">
        <div class="progress-bar-fill" style="width: 0%;"></div>
      </div>
    `;
    elements.finalWeightsBarList.appendChild(row);

    // Trigger progressive animated bar filling
    setTimeout(() => {
      row.querySelector('.progress-bar-fill').style.width = `${percentage}%`;
    }, 100 + (index * 50));
  });

  // 2. Draw Chart.js horizontal bar chart
  renderWeightsBarChart(rankedWeights);
}

function renderWeightsBarChart(rankedWeights) {
  const ctx = document.getElementById('weightsChart').getContext('2d');
  
  if (state.weightsChart) {
    state.weightsChart.destroy();
  }

  const labels = rankedWeights.map(w => w.id);
  const data = rankedWeights.map(w => w.weight * 100);
  const fullNames = rankedWeights.map(w => w.name);

  state.weightsChart = new Chart(ctx, {
    type: 'bar',
    data: {
      labels: labels,
      datasets: [{
        label: 'Global Weight (%)',
        data: data,
        backgroundColor: 'rgba(99, 102, 241, 0.7)',
        borderColor: 'rgba(99, 102, 241, 1)',
        borderWidth: 1.5,
        borderRadius: 5,
        barThickness: 24
      }]
    },
    options: {
      indexAxis: 'y', // Horizontal bars
      responsive: true,
      maintainAspectRatio: false,
      plugins: {
        legend: { display: false },
        tooltip: {
          callbacks: {
            afterLabel: (context) => ` ${fullNames[context.dataIndex]}`
          }
        }
      },
      scales: {
        x: {
          title: {
            display: true,
            text: 'Weight Priority Percentage (%)',
            color: '#94a3b8',
            font: { family: 'Outfit', size: 12 }
          },
          grid: { color: 'rgba(255,255,255,0.05)' },
          ticks: { color: '#94a3b8' },
          max: Math.max(...data) * 1.15
        },
        y: {
          grid: { display: false },
          ticks: { color: '#94a3b8', font: { weight: 'bold' } }
        }
      }
    }
  });
}
