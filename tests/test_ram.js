/**
 * Verification Script for Roadmap Engine
 * Test Case: Farmer Ram
 */

class RoadmapEngine {
    constructor() {
        this.LABOR_INTENSITY_MAP = { 'Low': 1, 'Medium': 2, 'High': 3, 'Very High': 4 };
        this.PHYSICAL_CAPACITY_MAP = { 'Full': 3, 'Assisted': 2, 'Limited': 1 };
        this.HEALTH_MAP = { 'High': 3, 'Medium': 2, 'Low': 1 };
    }

    evaluate(data) {
        const currentAge = parseInt(data.age);
        const healthScore = this.HEALTH_MAP[data.health];
        const capacityScore = this.PHYSICAL_CAPACITY_MAP[data.physicalAbility];
        const laborIntensity = this.LABOR_INTENSITY_MAP[data.laborIntensity];
        const childrenStatus = data.childrenStatus;
        const laborTrend = data.laborTrend;

        let baseLaborScore = (data.familyMembers > 0) ? 5 : 2;
        if (laborTrend === 'Increasing') baseLaborScore += 2;
        if (laborTrend === 'Stable') baseLaborScore += 0;
        if (laborTrend === 'Declining') baseLaborScore -= 2;

        let futureLaborPenalty = 0;
        if (childrenStatus === 'Migrating') futureLaborPenalty = -3;
        if (childrenStatus === 'Absent') futureLaborPenalty = -4;
        if (childrenStatus === 'Staying') futureLaborPenalty = +2;

        const ageDecay = (age) => {
            if (age < 45) return 0;
            if (age < 55) return -1;
            if (age < 65) return -3;
            return -5;
        };

        const periods = [
            { id: '0-3', label: 'Year 0–3', addYears: 3 },
            { id: '3-5', label: 'Year 3–5', addYears: 5 },
            { id: '5-10', label: 'Year 5–10', addYears: 10 }
        ];

        let results = {};
        periods.forEach(period => {
            const futureAge = currentAge + period.addYears;
            let futurePhysicalScore = capacityScore * 3;
            futurePhysicalScore += ageDecay(futureAge);
            if (healthScore === 1) futurePhysicalScore -= 2;

            let futureLaborScore = baseLaborScore;
            if (period.id !== '0-3') {
                futureLaborScore += futureLaborPenalty;
            }

            const demand = laborIntensity * 2.5;
            const supply = (futurePhysicalScore * 0.6) + (futureLaborScore * 0.4);
            const gap = demand - supply;

            let status = 'Safe';
            let explanation = '';

            if (gap > 3) {
                status = 'High Risk';
                explanation = `Physical demand (${data.laborIntensity}) exceeds projected capacity significantly.`;
            } else if (gap > 0) {
                status = 'Warning';
                explanation = `Labor capacity will be tight. Reliance on external help will increase.`;
            } else {
                status = 'Safe';
                explanation = `Capacity sufficient to manage ${data.cropName}.`;
            }
            results[period.id] = { status, explanation };
        });

        let verdict = 'Continue';
        const r10 = results['5-10'].status;
        const r5 = results['3-5'].status;

        if (r10 === 'High Risk') verdict = 'Unsustainable Long-Term';
        else if (r10 === 'Warning' || r5 === 'High Risk') verdict = 'Future Risk Detected';
        else if (r5 === 'Warning') verdict = 'Continue with Adjustments';
        else verdict = 'Continue';

        return { timeline: results, verdict: { status: verdict } };
    }
}

// Test Case: Ram
const ramData = {
    age: 48,
    health: 'Medium',
    physicalAbility: 'Full',
    familyMembers: 1,
    childrenStatus: 'Migrating',
    laborTrend: 'Declining',
    cropName: 'Pomegranate',
    laborIntensity: 'Low',
    mechanization: 'Manual',
    seasonLength: 'Long'
};

const engine = new RoadmapEngine();
const result = engine.evaluate(ramData);
console.log("VERDICT:", result.verdict.status);
console.log("Timeline 5-10:", result.timeline['5-10'].status);
