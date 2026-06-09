/**
 * math.js - Core MCDM Mathematical Library
 * Implements Fuzzy DEMATEL and Fuzzy ANP algorithms.
 */

const MathEngine = {
  // Triangular Fuzzy Numbers (TFN) Scale
  LinguisticScale: {
    'NO': { label: 'No Influence (NO)', tfn: [0.0, 0.0, 0.25] },
    'VL': { label: 'Very Low Influence (VL)', tfn: [0.0, 0.25, 0.5] },
    'L':  { label: 'Low Influence (L)', tfn: [0.25, 0.5, 0.75] },
    'H':  { label: 'High Influence (H)', tfn: [0.5, 0.75, 1.0] },
    'VH': { label: 'Very High Influence (VH)', tfn: [0.75, 1.0, 1.0] }
  },

  /**
   * Defuzzifies a TFN [l, m, u] into a crisp value using the Centroid method
   */
  defuzzifyCentroid(tfn) {
    const [l, m, u] = tfn;
    return (l + 2 * m + u) / 4;
  },

  /**
   * Defuzzifies a TFN [l, m, u] using the CFCS (Converting Fuzzy data into Crisp Scores) method.
   * Assumes min/max bounds for normalisation.
   */
  defuzzifyCFCS(tfn, minL = 0, maxU = 1) {
    const [l, m, u] = tfn;
    const delta = maxU - minL;
    if (delta === 0) return m;

    const xl = (l - minL) / delta;
    const xm = (m - minL) / delta;
    const xr = (u - minL) / delta;

    const xls = xl / (1 + xl - xm);
    const xrs = xr / (1 + xm - xr);

    const crispNormalized = (xls * (1 - xls) + xrs * xrs) / (1 - xls + xrs);
    return minL + crispNormalized * delta;
  },

  /**
   * Creates an n x n identity matrix
   */
  identityMatrix(n) {
    const matrix = [];
    for (let i = 0; i < n; i++) {
      matrix[i] = [];
      for (let j = 0; j < n; j++) {
        matrix[i][j] = (i === j) ? 1.0 : 0.0;
      }
    }
    return matrix;
  },

  /**
   * Transposes a matrix
   */
  transposeMatrix(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const transposed = [];
    for (let j = 0; j < cols; j++) {
      transposed[j] = [];
      for (let i = 0; i < rows; i++) {
        transposed[j][i] = matrix[i][j];
      }
    }
    return transposed;
  },

  /**
   * Multiplies two matrices
   */
  multiplyMatrices(A, B) {
    const rowsA = A.length;
    const colsA = A[0].length;
    const colsB = B[0].length;
    const result = [];
    
    for (let i = 0; i < rowsA; i++) {
      result[i] = [];
      for (let j = 0; j < colsB; j++) {
        let sum = 0;
        for (let k = 0; k < colsA; k++) {
          sum += A[i][k] * B[k][j];
        }
        result[i][j] = sum;
      }
    }
    return result;
  },

  /**
   * Subtracts matrix B from A
   */
  subtractMatrices(A, B) {
    const rows = A.length;
    const cols = A[0].length;
    const result = [];
    for (let i = 0; i < rows; i++) {
      result[i] = [];
      for (let j = 0; j < cols; j++) {
        result[i][j] = A[i][j] - B[i][j];
      }
    }
    return result;
  },

  /**
   * Inverts an n x n matrix using Gaussian Elimination with partial pivoting
   */
  invertMatrix(matrix) {
    const n = matrix.length;
    const A = [];
    // Clone matrix and append identity matrix (Augmented Matrix)
    for (let i = 0; i < n; i++) {
      A[i] = [...matrix[i]];
      for (let j = 0; j < n; j++) {
        A[i][n + j] = (i === j) ? 1.0 : 0.0;
      }
    }

    for (let i = 0; i < n; i++) {
      // Find pivot row
      let maxRow = i;
      for (let k = i + 1; k < n; k++) {
        if (Math.abs(A[k][i]) > Math.abs(A[maxRow][i])) {
          maxRow = k;
        }
      }

      // Swap rows
      const temp = A[i];
      A[i] = A[maxRow];
      A[maxRow] = temp;

      // Check for singular matrix
      if (Math.abs(A[i][i]) < 1e-12) {
        throw new Error("Matrix is singular and cannot be inverted.");
      }

      // Eliminate elements below and above pivot
      for (let k = 0; k < n; k++) {
        if (k !== i) {
          const factor = A[k][i] / A[i][i];
          for (let j = i; j < 2 * n; j++) {
            A[k][j] -= factor * A[i][j];
          }
        }
      }

      // Scale pivot row to 1
      const pivot = A[i][i];
      for (let j = i; j < 2 * n; j++) {
        A[i][j] /= pivot;
      }
    }

    // Extract inverted matrix
    const inverse = [];
    for (let i = 0; i < n; i++) {
      inverse[i] = [];
      for (let j = 0; j < n; j++) {
        inverse[i][j] = A[i][n + j];
      }
    }
    return inverse;
  },

  /**
   * Normalizes the crisp direct-relation matrix
   */
  normalizeDirectMatrix(crispMatrix) {
    const n = crispMatrix.length;
    let maxRowSum = 0;
    
    for (let i = 0; i < n; i++) {
      let rowSum = 0;
      for (let j = 0; j < n; j++) {
        rowSum += crispMatrix[i][j];
      }
      if (rowSum > maxRowSum) {
        maxRowSum = rowSum;
      }
    }

    const normalized = [];
    for (let i = 0; i < n; i++) {
      normalized[i] = [];
      for (let j = 0; j < n; j++) {
        normalized[i][j] = crispMatrix[i][j] / (maxRowSum || 1);
      }
    }
    return { normalized, factor: maxRowSum };
  },

  /**
   * Computes the Total-Relation Matrix T = X * (I - X)^-1
   */
  computeTotalRelationMatrix(normalizedMatrix) {
    const n = normalizedMatrix.length;
    const I = this.identityMatrix(n);
    const I_minus_X = this.subtractMatrices(I, normalizedMatrix);
    const inverse = this.invertMatrix(I_minus_X);
    return this.multiplyMatrices(normalizedMatrix, inverse);
  },

  /**
   * Computes DEMATEL coordinates (D+R, D-R)
   * D: Row sums (influence given)
   * R: Column sums (influence received)
   */
  computeDematelCoordinates(totalMatrix) {
    const n = totalMatrix.length;
    const D = [];
    const R = Array(n).fill(0);

    for (let i = 0; i < n; i++) {
      let rowSum = 0;
      for (let j = 0; j < n; j++) {
        const val = totalMatrix[i][j];
        rowSum += val;
        R[j] += val; // Aggregate column sums
      }
      D[i] = rowSum;
    }

    const prominence = []; // D + R
    const relation = [];   // D - R
    const classifications = []; // Cause or Effect

    for (let i = 0; i < n; i++) {
      prominence[i] = D[i] + R[i];
      relation[i] = D[i] - R[i];
      classifications[i] = relation[i] >= 0 ? 'Cause' : 'Effect';
    }

    return { D, R, prominence, relation, classifications };
  },

  /**
   * Performs column-normalization to ensure columns sum to 1 (making matrix stochastic)
   */
  columnNormalize(matrix) {
    const rows = matrix.length;
    const cols = matrix[0].length;
    const result = [];
    
    for (let i = 0; i < rows; i++) {
      result[i] = [];
    }

    for (let j = 0; j < cols; j++) {
      let colSum = 0;
      for (let i = 0; i < rows; i++) {
        colSum += matrix[i][j];
      }
      
      for (let i = 0; i < rows; i++) {
        result[i][j] = colSum === 0 ? 0 : matrix[i][j] / colSum;
      }
    }
    return result;
  },

  /**
   * Computes the limit supermatrix by raising it to powers until convergence
   * Limit W^k as k -> infinity
   */
  convergeSupermatrix(supermatrix, maxIterations = 500, tolerance = 1e-6) {
    const n = supermatrix.length;
    let W = [];
    
    // Initial clone
    for (let i = 0; i < n; i++) {
      W[i] = [...supermatrix[i]];
    }

    let iterations = 0;
    let converged = false;

    while (iterations < maxIterations && !converged) {
      const nextW = this.multiplyMatrices(W, W);
      
      // Check difference between W and nextW
      let maxDiff = 0;
      for (let i = 0; i < n; i++) {
        for (let j = 0; j < n; j++) {
          const diff = Math.abs(nextW[i][j] - W[i][j]);
          if (diff > maxDiff) {
            maxDiff = diff;
          }
        }
      }

      W = nextW;
      iterations++;

      if (maxDiff < tolerance) {
        converged = true;
        break;
      }
    }

    // Extract weights from the first column (in a converged stochastic matrix, all columns are identical)
    const weights = [];
    for (let i = 0; i < n; i++) {
      weights[i] = W[i][0];
    }

    // Normalize weights to sum exactly to 1.0 (to fix float inaccuracies)
    const totalWeight = weights.reduce((a, b) => a + b, 0);
    const normalizedWeights = weights.map(w => totalWeight === 0 ? 1 / n : w / totalWeight);

    return {
      limitMatrix: W,
      weights: normalizedWeights,
      iterations,
      converged
    };
  }
};

// Expose to browser global scope
if (typeof window !== 'undefined') {
  window.MathEngine = MathEngine;
}
if (typeof module !== 'undefined' && module.exports) {
  module.exports = MathEngine;
}
