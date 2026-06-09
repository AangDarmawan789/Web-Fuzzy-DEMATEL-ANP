<?php

namespace App\Http\Controllers;

use Illuminate\Http\Request;
use Illuminate\Routing\Controller;

class FuzzyDematelAnpController extends Controller
{
    private array $linguisticScale = [
        'NO' => [0.0, 0.0, 0.25], // Equal Importance / No Influence
        'VL' => [0.0, 0.25, 0.5], // Slight Importance
        'L'  => [0.25, 0.5, 0.75], // Moderate Importance
        'H'  => [0.5, 0.75, 1.0], // Strong Importance
        'VH' => [0.75, 1.0, 1.0], // Extreme Importance
    ];

    public function index()
    {
        // Serve the main cockpit view
        return view('dematel-anp.index');
    }

    public function calculate(Request $request)
    {
        $validated = $request->validate([
            'criteria' => 'required|array',
            'experts' => 'required|array',
            'threshold' => 'required|numeric',
        ]);

        $criteria = $validated['criteria'];
        $experts = $validated['experts'];
        $threshold = (float) $validated['threshold'];
        $n = count($criteria);

        if ($n < 3) {
            return response()->json(['error' => 'At least 3 criteria required.'], 400);
        }

        // 1. Fuzzy Aggregation
        $aggregatedFuzzy = array_fill(0, $n, array_fill(0, $n, [0.0, 0.0, 0.0]));
        $numExperts = count($experts) ?: 1;

        foreach ($experts as $expert) {
            $matrix = $expert['matrix'];
            for ($i = 0; $i < $n; $i++) {
                for ($j = 0; $j < $n; $j++) {
                    $val = $matrix[$i][$j] ?? 'NO';
                    $tfn = $this->linguisticScale[$val] ?? $this->linguisticScale['NO'];
                    $aggregatedFuzzy[$i][$j][0] += $tfn[0] / $numExperts;
                    $aggregatedFuzzy[$i][$j][1] += $tfn[1] / $numExperts;
                    $aggregatedFuzzy[$i][$j][2] += $tfn[2] / $numExperts;
                }
            }
        }

        // 2. Defuzzification (Centroid)
        $crispDirect = array_fill(0, $n, array_fill(0, $n, 0.0));
        for ($i = 0; $i < $n; $i++) {
            for ($j = 0; $j < $n; $j++) {
                if ($i === $j) {
                    $crispDirect[$i][$j] = 0.0;
                } else {
                    $tfn = $aggregatedFuzzy[$i][$j];
                    $crispDirect[$i][$j] = ($tfn[0] + 2 * $tfn[1] + $tfn[2]) / 4;
                }
            }
        }

        // 3. Normalize Direct Relation Matrix
        $maxRowSum = 0;
        for ($i = 0; $i < $n; $i++) {
            $rowSum = array_sum($crispDirect[$i]);
            if ($rowSum > $maxRowSum) {
                $maxRowSum = $rowSum;
            }
        }

        $normalized = array_fill(0, $n, array_fill(0, $n, 0.0));
        for ($i = 0; $i < $n; $i++) {
            for ($j = 0; $j < $n; $j++) {
                $normalized[$i][$j] = $crispDirect[$i][$j] / ($maxRowSum ?: 1);
            }
        }

        // 4. Calculate Total Relation Matrix T = X * (I - X)^-1
        $totalMatrix = $this->computeTotalRelationMatrix($normalized, $n);

        // 5. Compute DEMATEL coordinates (D, R, Prominence, Net Relation)
        $D = array_fill(0, $n, 0.0);
        $R = array_fill(0, $n, 0.0);
        for ($i = 0; $i < $n; $i++) {
            $rowSum = 0;
            for ($j = 0; $j < $n; $j++) {
                $val = $totalMatrix[$i][$j];
                $rowSum += $val;
                $R[$j] += $val;
            }
            $D[$i] = $rowSum;
        }

        $prominence = [];
        $relation = [];
        $classifications = [];
        $dominantCauseIndex = -1;
        $maxCauseValue = -INF;

        for ($i = 0; $i < $n; $i++) {
            $prominence[$i] = $D[$i] + $R[$i];
            $relation[$i] = $D[$i] - $R[$i];
            $classifications[$i] = $relation[$i] >= 0 ? 'Cause' : 'Effect';
            
            if ($relation[$i] > 0 && $relation[$i] > $maxCauseValue) {
                $maxCauseValue = $relation[$i];
                $dominantCauseIndex = $i;
            }
        }
        
        $dominantCause = $dominantCauseIndex >= 0 ? $criteria[$dominantCauseIndex]['id'] : 'N/A';

        // 6. Network Supermatrix Assembly
        $wUnweighted = array_fill(0, $n, array_fill(0, $n, 0.0));
        $anpEdges = [];
        for ($j = 0; $j < $n; $j++) {
            $influencers = [];
            for ($i = 0; $i < $n; $i++) {
                if ($i !== $j && $totalMatrix[$i][$j] >= $threshold) {
                    $influencers[] = $i;
                    $anpEdges[] = ['source' => $i, 'target' => $j, 'value' => $totalMatrix[$i][$j]];
                }
            }

            $numInf = count($influencers);
            if ($numInf === 0) {
                for ($i = 0; $i < $n; $i++) {
                    $wUnweighted[$i][$j] = 1.0 / $n;
                }
            } elseif ($numInf === 1) {
                $wUnweighted[$influencers[0]][$j] = 1.0;
            } else {
                for ($x = 0; $x < $numInf; $x++) {
                    $wUnweighted[$influencers[$x]][$j] = 1.0 / $numInf; // Equal weights fallback if no pairwise
                }
            }
        }

        return response()->json([
            'status' => 'success',
            'data' => [
                'totalRelation' => $totalMatrix,
                'D' => $D,
                'R' => $R,
                'prominence' => $prominence,
                'relation' => $relation,
                'classifications' => $classifications,
                'dominantCause' => $dominantCause,
                'anpEdges' => $anpEdges,
            ]
        ]);
    }

    private function computeTotalRelationMatrix(array $X, int $n): array
    {
        $I = array_fill(0, $n, array_fill(0, $n, 0.0));
        for ($i = 0; $i < $n; $i++) {
            $I[$i][$i] = 1.0;
        }

        $I_minus_X = array_fill(0, $n, array_fill(0, $n, 0.0));
        for ($i = 0; $i < $n; $i++) {
            for ($j = 0; $j < $n; $j++) {
                $I_minus_X[$i][$j] = $I[$i][$j] - $X[$i][$j];
            }
        }

        $inverse = $this->invertMatrix($I_minus_X, $n);

        $T = array_fill(0, $n, array_fill(0, $n, 0.0));
        for ($i = 0; $i < $n; $i++) {
            for ($j = 0; $j < $n; $j++) {
                $sum = 0;
                for ($k = 0; $k < $n; $k++) {
                    $sum += $X[$i][$k] * $inverse[$k][$j];
                }
                $T[$i][$j] = $sum;
            }
        }
        return $T;
    }

    private function invertMatrix(array $matrix, int $n): array
    {
        $A = [];
        for ($i = 0; $i < $n; $i++) {
            $A[$i] = $matrix[$i];
            for ($j = 0; $j < $n; $j++) {
                $A[$i][$n + $j] = ($i === $j) ? 1.0 : 0.0;
            }
        }

        for ($i = 0; $i < $n; $i++) {
            $maxRow = $i;
            for ($k = $i + 1; $k < $n; $k++) {
                if (abs($A[$k][$i]) > abs($A[$maxRow][$i])) {
                    $maxRow = $k;
                }
            }

            $temp = $A[$i];
            $A[$i] = $A[$maxRow];
            $A[$maxRow] = $temp;

            if (abs($A[$i][$i]) < 1e-12) {
                // If singular, return identity to avoid fatal crash (fallback)
                $fallback = array_fill(0, $n, array_fill(0, $n, 0.0));
                for ($k=0; $k<$n; $k++) $fallback[$k][$k] = 1.0;
                return $fallback;
            }

            for ($k = 0; $k < $n; $k++) {
                if ($k !== $i) {
                    $factor = $A[$k][$i] / $A[$i][$i];
                    for ($j = $i; $j < 2 * $n; $j++) {
                        $A[$k][$j] -= $factor * $A[$i][$j];
                    }
                }
            }

            $pivot = $A[$i][$i];
            for ($j = $i; $j < 2 * $n; $j++) {
                $A[$i][$j] /= $pivot;
            }
        }

        $inverse = [];
        for ($i = 0; $i < $n; $i++) {
            $inverse[$i] = [];
            for ($j = 0; $j < $n; $j++) {
                $inverse[$i][$j] = $A[$i][$n + $j];
            }
        }
        return $inverse;
    }
}
