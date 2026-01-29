import random
import math



def generate_cities(n, max_coord=1000):
    """
    Generates n cities with random (x, y) coordinates
    """
    return [(random.randint(0, max_coord),
             random.randint(0, max_coord)) for _ in range(n)]




def euclidean_distance(a, b):
    return math.hypot(a[0] - b[0], a[1] - b[1])


def tour_length(tour, cities):
    """
    Calculates total distance of a tour
    """
    total = 0
    n = len(tour)

    for i in range(n):  
        current_city = cities[tour[i]]
        next_city = cities[tour[(i + 1) % n]]
        total += euclidean_distance(current_city, next_city)

    return total



def two_opt(tour):
    """
    Reverses a segment of the tour
    """
    i, j = sorted(random.sample(range(len(tour)), 2))
    return tour[:i] + tour[i:j][::-1] + tour[j:]


def swap(tour):
    """
    Swaps two cities in the tour
    """
    i, j = random.sample(range(len(tour)), 2)
    new_tour = tour[:]
    new_tour[i], new_tour[j] = new_tour[j], new_tour[i]
    return new_tour



def simulated_annealing(
    cities,
    initial_temp=10000,
    cooling_type="exponential",
    alpha=0.995,
    beta=1,
    min_temp=1e-3,
    max_iterations=10000
):
    """
    Solves TSP using Simulated Annealing
    """

    n = len(cities)

    # Initial random solution
    current_tour = list(range(n))
    random.shuffle(current_tour)
    current_cost = tour_length(current_tour, cities)

    best_tour = current_tour[:]
    best_cost = current_cost

    temperature = initial_temp

    for iteration in range(max_iterations):

        if temperature < min_temp:
            break

        # Select neighborhood move
        if random.random() < 0.7:
            candidate = two_opt(current_tour)
        else:
            candidate = swap(current_tour)

        candidate_cost = tour_length(candidate, cities)
        delta = candidate_cost - current_cost

        # Acceptance rule
        if delta < 0 or random.random() < math.exp(-delta / temperature):
            current_tour = candidate
            current_cost = candidate_cost

            if current_cost < best_cost:
                best_tour = current_tour[:]
                best_cost = current_cost

        # Cooling schedule
        if cooling_type == "exponential":
            temperature *= alpha
        elif cooling_type == "linear":
            temperature -= beta

    return best_tour, round(best_cost, 2)




def main():
    NUM_CITIES = 30

    cities = generate_cities(NUM_CITIES)

    print("Running Simulated Annealing with Exponential Cooling...")
    best_tour_exp, best_cost_exp = simulated_annealing(
        cities,
        cooling_type="exponential"
    )

    print("Best Distance (Exponential):", best_cost_exp)

    print("\nRunning Simulated Annealing with Linear Cooling...")
    best_tour_lin, best_cost_lin = simulated_annealing(
        cities,
        cooling_type="linear"
    )

    print("Best Distance (Linear):", best_cost_lin)


if __name__ == "__main__":
    main()
