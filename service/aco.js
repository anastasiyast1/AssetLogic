function optimize(candidates, requiredQuantity, options = {}) {
    const ants = options.ants || 30;

    const iterations = options.iterations || 50;

    const alpha = options.alpha || 1;

    const beta = options.beta || 2;

    const evaporation = options.evaporation || 0.1;

    const pheromones = {};

    candidates.forEach(c => {
        pheromones[c.ownershipId] = 1;
    });

    let bestSolution = null;
    let bestScore = Infinity;

    for (let iteration = 0; iteration < iterations; iteration++) {
        const solutions = [];
        for (let ant = 0; ant < ants; ant++) {
            const solution =
                buildSolution(
                    candidates,
                    requiredQuantity,
                    pheromones,
                    alpha,
                    beta
                );
            const score = evaluate(solution);

            solutions.push({ solution, score });
            if (score < bestScore) {
                bestScore = score;
                bestSolution = solution;
            }
        }
        updatePheromones(pheromones, solutions, evaporation);
    }
    return {
        solution: bestSolution,
        score: bestScore
    };
}
function buildSolution(
    candidates,
    requiredQuantity,
    pheromones,
    alpha,
    beta
) {
    let remaining = requiredQuantity;
    const solution = [];
    const available = [...candidates];
    while (remaining > 0 && available.length > 0) {
        const probabilities = available.map(c => {
                const pheromone =
                    Math.pow(
                        pheromones[c.ownershipId],
                        alpha
                    );
                const heuristic =
                    Math.pow(
                        c.quantity /
                        c.deliveryTime,
                        beta
                    );
                return (
                    pheromone *
                    heuristic
                );
            });
        const sum = probabilities.reduce((a, b) => a + b, 0);

        let random =Math.random() * sum;
        let selectedIndex = 0;
        for (let i = 0; i < probabilities.length; i++) {
            random -= probabilities[i];
            if (random <= 0) {
                selectedIndex = i;
                break;
            }
        }
        const selected = available[selectedIndex];
        const amount = Math.min(selected.quantity, remaining);
        solution.push({
            ownershipId: selected.ownershipId,
            senderUserId: selected.senderUserId,
            quantity: amount,
            deliveryTime: selected.deliveryTime
        });
        remaining -= amount;
        available.splice(selectedIndex, 1);
    }
    return solution;
}

function evaluate(solution) {
    if (solution.length === 0) {
        return Infinity;
    }

    const maxTime =
        Math.max(
            ...solution.map(
                s => s.deliveryTime
            )
        );
    const senderCount =
        solution.length;
    return (
        maxTime +
        senderCount * 300
    );
}

function updatePheromones(pheromones, solutions, evaporation) {
    Object.keys(pheromones).forEach(id => {
        pheromones[id] *= (1 - evaporation);
    });
    solutions.forEach(s => {
        const reward = 10000 / s.score;
        s.solution.forEach(item => {
            pheromones[item.ownershipId] += reward;
        });
    });
}

module.exports = {
    optimize
};