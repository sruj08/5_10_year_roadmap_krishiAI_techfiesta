/**
 * 5-10 Year Roadmap Feature - Logic Engine
 * 
 * ROLE: The "Future Strategist"
 * GOAL: Forecast whether a farmer's CURRENT crop fits their FUTURE capability.
 * CONSTRAINT: Strictly no business advice, new ideas, or profit talk.
 */

class RoadmapEngine {
    constructor() {
        this.LABOR_INTENSITY_MAP = {
            'Low': 1,
            'Medium': 2,
            'High': 3,
            'Very High': 4
        };
        
        this.PHYSICAL_CAPACITY_MAP = {
            'Full': 3,
            'Assisted': 2,
            'Limited': 1
        };

        this.HEALTH_MAP = {
            'High': 3,
            'Medium': 2,
            'Low': 1
        };
    }

    /**
     * Evaluates the farmer's future based on current inputs.
     * @param {Object} data - The farmer and crop data.
     * @returns {Object} structured analysis result
     */
    evaluate(data) {
        // Unpack basics
        const currentAge = parseInt(data.age);
        const healthScore = this.HEALTH_MAP[data.health];
        const capacityScore = this.PHYSICAL_CAPACITY_MAP[data.physicalAbility];
        const laborIntensity = this.LABOR_INTENSITY_MAP[data.laborIntensity];
        
        const childrenStatus = data.childrenStatus; // Staying, Migrating, Absent
        const laborTrend = data.laborTrend; // Increasing, Stable, Declining

        // --- FORECASTING MODEL ---
        
        // 1. PROJECTED LABOR AVAILABILITY SCORING (0-10 Scale, Higher is better)
        // Base score starts with Family Support
        let baseLaborScore = (data.familyMembers > 0) ? 5 : 2; 

        // Adjust based on Trend
        if (laborTrend === 'Increasing') baseLaborScore += 2;
        if (laborTrend === 'Stable') baseLaborScore += 0;
        if (laborTrend === 'Declining') baseLaborScore -= 2;

        // Adjust based on Children (Future 5yr+ impact)
        let futureLaborPenalty = 0;
        if (childrenStatus === 'Migrating') futureLaborPenalty = -3;
        if (childrenStatus === 'Absent') futureLaborPenalty = -4;
        if (childrenStatus === 'Staying') futureLaborPenalty = +2;

        // 2. PROJECTED PHYSICAL CAPACITY (0-10 Scale)
        // Age decay factor
        const ageDecay = (age) => {
            if (age < 45) return 0;
            if (age < 55) return -1;
            if (age < 65) return -3;
            return -5;
        };

        // --- TIME-BASED ANALYSIS ---

        const periods = [
            { id: '0-3', label: 'Year 0–3', addYears: 3 },
            { id: '3-5', label: 'Year 3–5', addYears: 5 },
            { id: '5-10', label: 'Year 5–10', addYears: 10 }
        ];

        let results = {};
        
        periods.forEach(period => {
            const futureAge = currentAge + period.addYears;
            
            // Calculate Future Physical Score
            let futurePhysicalScore = capacityScore * 3; // Normalize to ~9
            futurePhysicalScore += ageDecay(futureAge);
            if (healthScore === 1) futurePhysicalScore -= 2; // Low health penalty

            // Calculate Future Labor Score
            let futureLaborScore = baseLaborScore;
            // Apply future penalties progressively
            if (period.id !== '0-3') {
                futureLaborScore += futureLaborPenalty;
            }

            // --- RISK CALCULATION ---
            // Demand > Supply?
            // Crop Demand = laborIntensity * 3 (Scale 3-12)
            const demand = laborIntensity * 2.5; // Scale: Low=2.5, Med=5, High=7.5, V.High=10
            
            // Supply = Self Physical + Family Labor
            // We weigh Self Physical higher because family can leave, but self is constant (until health fails)
            const supply = (futurePhysicalScore * 0.6) + (futureLaborScore * 0.4);

            const gap = demand - supply;

            let status = 'Safe';
            let explanation = '';

            if (gap > 3) {
                status = 'High Risk';
                explanation = `Physical demand (${data.laborIntensity}) exceeds projected capacity significantly.`;
                if (futureAge > 60) explanation += ` Age (${futureAge}) becomes a critical limiter.`;
                if (futureLaborScore < 3) explanation += ` Critical lack of support expected.`;
            } else if (gap > 0) {
                status = 'Warning';
                explanation = `Labor capacity will be tight. Reliance on external help will increase.`;
                if (childrenStatus === 'Migrating' && period.id !== '0-3') explanation = `Family support leaves, increasing burden on you.`;
            } else {
                status = 'Safe';
                explanation = `Capacity sufficient to manage ${data.cropName}.`;
            }

            results[period.id] = { status, explanation };
        });

        // --- OVERALL VERDICT ---
        let verdict = 'Continue';
        let verdictExplanation = '';

        const r10 = results['5-10'].status;
        const r5 = results['3-5'].status;

        if (r10 === 'High Risk') {
            verdict = 'Unsustainable Long-Term';
            verdictExplanation = `While manageable now, the combination of aging and labor decline makes ${data.cropName} physically unsafe to manage alone in 5+ years.`;
        } else if (r10 === 'Warning' || r5 === 'High Risk') {
            verdict = 'Future Risk Detected';
            verdictExplanation = `Significant strain projected within 5 years. Without mechanization or guaranteed hired labor, this crop will become a burden.`;
        } else if (r5 === 'Warning') {
            verdict = 'Continue with Adjustments';
            verdictExplanation = ` manageable, but you must plan for reduced personal physical contribution as you age.`;
        } else {
            verdict = 'Continue';
            verdictExplanation = `Your profile suggests you can comfortably manage this crop for the next decade.`;
        }

        return {
            snapshot: {
                age: currentAge,
                health: data.health,
                trend: data.laborTrend,
                crop: data.cropName
            },
            timeline: results,
            verdict: {
                status: verdict,
                explanation: verdictExplanation
            }
        };
    }
}

// --- DOM INTERACTION ---

document.addEventListener('DOMContentLoaded', () => {
    const engine = new RoadmapEngine();
    const form = document.getElementById('roadmap-form');
    const resultsSection = document.getElementById('results-section');

    form.addEventListener('submit', (e) => {
        e.preventDefault();

        // Gather Data
        const formData = {
            age: document.getElementById('age').value,
            health: document.getElementById('health').value,
            physicalAbility: document.getElementById('physicalAbility').value,
            familyMembers: document.getElementById('familyMembers').value,
            childrenStatus: document.getElementById('childrenStatus').value,
            laborTrend: document.getElementById('laborTrend').value,
            cropName: document.getElementById('cropName').value,
            laborIntensity: document.getElementById('laborIntensity').value,
            mechanization: document.getElementById('mechanization').value,
            seasonLength: document.getElementById('seasonLength').value
        };

        // Run Logic
        const analysis = engine.evaluate(formData);

        // Render Results
        renderResults(analysis);
    });

    function renderResults(data) {
        // 1. Populate Snapshot
        document.getElementById('snap-age').textContent = data.snapshot.age;
        document.getElementById('snap-health').textContent = data.snapshot.health;
        document.getElementById('snap-trend').textContent = data.snapshot.trend;
        document.getElementById('snap-crop').textContent = data.snapshot.crop;

        // 2. Populate Timeline
        renderTimelineCard('0-3', data.timeline['0-3']);
        renderTimelineCard('3-5', data.timeline['3-5']);
        renderTimelineCard('5-10', data.timeline['5-10']);

        // 3. Populate Verdict
        const verdictStatus = document.getElementById('verdict-status');
        verdictStatus.textContent = data.verdict.status;
        verdictStatus.className = 'verdict-status ' + getStatusColorClass(data.verdict.status);
        
        document.getElementById('verdict-explanation').textContent = data.verdict.explanation;

        // 4. Update Guidance Text
        document.getElementById('guidance-crop-name').textContent = data.snapshot.crop;
        // Determine the "break point" year broadly
        let riskYear = "10+";
        if (data.timeline['5-10'].status !== 'Safe') riskYear = "5";
        if (data.timeline['3-5'].status !== 'Safe') riskYear = "3";
        if (data.timeline['0-3'].status !== 'Safe') riskYear = "0";

        document.getElementById('guidance-year').textContent = riskYear;

        // Show Results
        resultsSection.style.display = 'block';
        resultsSection.scrollIntoView({ behavior: 'smooth' });
    }

    function renderTimelineCard(id, data) {
        const card = document.getElementById(`card-${id}`);
        const statusEl = document.getElementById(`status-${id}`);
        const explainEl = document.getElementById(`explain-${id}`);

        // Reset classes
        card.className = 'timeline-card';
        statusEl.className = 'timeline-status';

        // Add specific classes
        const colorClass = getStatusColorClass(data.status); // safe, warning, high-risk
        card.classList.add(colorClass);
        statusEl.classList.add(colorClass);

        statusEl.textContent = data.status;
        explainEl.textContent = data.explanation;
    }

    function getStatusColorClass(statusText) {
        if (statusText.includes('High Risk') || statusText.includes('Unsustainable')) return 'high-risk';
        if (statusText.includes('Warning') || statusText.includes('Future Risk') || statusText.includes('Adjustments')) return 'warning';
        return 'safe';
    }
});
