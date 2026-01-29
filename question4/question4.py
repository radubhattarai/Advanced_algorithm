class SmartGridLoadBalancer:
    
    #Smart Grid Load Balancing using both Dynamic Programming and Greedy Strategy.
    #Compares optimal (DP) vs practical (Greedy) allocation approaches.
    
    
    def __init__(self, energy, time):
        self.s_available = [[0,0,0,0,0,1,1,1,1,1,1,1,1,1,1,1,1,1,0,0,0,0,0,0],
                            [1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1,1],
                            [0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,0,1,1,1,1,1,1,1,0]]
        self.energy = energy
        self.source_capacity = [50, 40, 60]  # [Solar, Hydro, Diesel]
        self.source_cost = [1.0, 1.5, 3.0]
        
        sources = self.check_sources(time)
        districts_demand = self.get_districts_demand(time)
        
        print("\n" + "="*100)
        print("SMART GRID LOAD BALANCING: DYNAMIC PROGRAMMING vs GREEDY STRATEGY")
        print("="*100)
        
        # Approach 1: Greedy Strategy
        print("\n[1] GREEDY STRATEGY (Fast, Practical)")
        print("-"*100)
        greedy_alloc, greedy_cost = self.greedy_allocation(districts_demand, sources)
        self.print_allocation_result("GREEDY", time, greedy_alloc, greedy_cost)
        
        # Approach 2: Dynamic Programming
        print("\n[2] DYNAMIC PROGRAMMING (Optimal, Theoretical)")
        print("-"*100)
        dp_alloc, dp_cost = self.dynamic_programming_allocation(districts_demand, sources)
        self.print_allocation_result("DYNAMIC PROGRAMMING", time, dp_alloc, dp_cost)
        
        # Comparison
        self.compare_strategies(greedy_alloc, greedy_cost, dp_alloc, dp_cost)
    
    def check_sources(self, time):
        """Get available capacity for each source at given time."""
        available = []
        for i in range(3):
            if self.s_available[i][time] == 1:
                available.append(self.source_capacity[i])
            else:
                available.append(0)
        return available
    
    def get_districts_demand(self, time):
        """Get all districts' demands for a specific hour."""
        if time in self.energy:
            return self.energy[time]
        return {}
    
    # ============================================================================
    # APPROACH 1: GREEDY STRATEGY - O(d) Time Complexity
    # ============================================================================
    def greedy_allocation(self, districts, sources):
        """
        Greedy Strategy: Allocate from cheapest source first.
        Time Complexity: O(d × 3) = O(d) where d = number of districts
        Space Complexity: O(d)
        """
        allocation = {}
        remaining_sources = sources[:]
        total_cost = 0
        
        # For each district, allocate from cheapest to most expensive
        for district, demand in districts.items():
            district_allocation = [0, 0, 0]  # [Solar, Hydro, Diesel]
            remaining_demand = demand
            
            # Greedy: use cheapest source first
            for source_idx in range(3):
                if remaining_demand <= 0:
                    break
                
                can_use = min(remaining_sources[source_idx], remaining_demand)
                district_allocation[source_idx] = can_use
                remaining_demand -= can_use
                remaining_sources[source_idx] -= can_use
                total_cost += can_use * self.source_cost[source_idx]
            
            allocation[district] = {
                "solar": district_allocation[0],
                "hydro": district_allocation[1],
                "diesel": district_allocation[2],
                "total": sum(district_allocation),
                "demand": demand
            }
        
        return allocation, total_cost
    

    def dynamic_programming_allocation(self, districts, sources):
        """
        Dynamic Programming Approach: Find optimal allocation that minimizes cost
        while considering all possible distributions.
        
        State: DP[solar_idx][hydro_idx][diesel_idx][district_idx] = 
               minimum cost to allocate to all districts up to district_idx
               using solar_idx, hydro_idx, diesel_idx capacity
        
        Time Complexity: O(S × H × D × d)
        Space Complexity: O(S × H × D × d)
        """
        districts_list = list(districts.items())
        d = len(districts_list)
        S, H, D = sources[0], sources[1], sources[2]
        
        # Memoization: stores computed states
        memo = {}
        
        def dp(district_idx, solar_left, hydro_left, diesel_left):
            """
            Recursive DP with memoization.
            Returns: (allocation_dict, minimum_cost)
            """
            # Base case: all districts allocated
            if district_idx == d:
                return {}, 0
            
            # Check memo
            state = (district_idx, solar_left, hydro_left, diesel_left)
            if state in memo:
                return memo[state]
            
            district_name, demand = districts_list[district_idx]
            best_cost = float('inf')
            best_allocation = {}
            
            # Try all possible allocations for current district
            # (within available capacity)
            for solar_use in range(min(solar_left, demand) + 1):
                for hydro_use in range(min(hydro_left, demand - solar_use) + 1):
                    diesel_use = demand - solar_use - hydro_use
                    
                    if diesel_use > diesel_left or diesel_use < 0:
                        continue
                    
                    # Cost of current allocation
                    current_cost = (solar_use * self.source_cost[0] +
                                   hydro_use * self.source_cost[1] +
                                   diesel_use * self.source_cost[2])
                    
                    # Recurse for next district
                    future_alloc, future_cost = dp(
                        district_idx + 1,
                        solar_left - solar_use,
                        hydro_left - hydro_use,
                        diesel_left - diesel_use
                    )
                    
                    total_cost = current_cost + future_cost
                    
                    # Update best solution
                    if total_cost < best_cost:
                        best_cost = total_cost
                        best_allocation = {
                            district_name: {
                                "solar": solar_use,
                                "hydro": hydro_use,
                                "diesel": diesel_use,
                                "total": solar_use + hydro_use + diesel_use,
                                "demand": demand
                            },
                            **future_alloc
                        }
            
            memo[state] = (best_allocation, best_cost)
            return best_allocation, best_cost
        
        allocation, total_cost = dp(0, S, H, D)
        return allocation, total_cost
    
    def print_allocation_result(self, strategy, hour, allocation, total_cost):
        """Print allocation table for a strategy."""
        print(f"Hour: {hour} | Strategy: {strategy}")
        print("-"*100)
        print(f"{'District':<15} {'Demand':<10} {'Solar':<10} {'Hydro':<10} {'Diesel':<10} {'Total':<10} {'% Met':<10}")
        print("-"*100)
        
        total_demand = 0
        total_allocated = 0
        
        for district in sorted(allocation.keys()):
            data = allocation[district]
            demand = data["demand"]
            solar = data["solar"]
            hydro = data["hydro"]
            diesel = data["diesel"]
            total = data["total"]
            percentage = (total / demand * 100) if demand > 0 else 0
            
            total_demand += demand
            total_allocated += total
            
            print(f"{district:<15} {demand:<10.0f} {solar:<10.0f} {hydro:<10.0f} {diesel:<10.0f} {total:<10.0f} {percentage:<10.1f}%")
        
        print("-"*100)
        overall_met = (total_allocated / total_demand * 100) if total_demand > 0 else 0
        print(f"{'TOTAL':<15} {total_demand:<10.0f} {'':<10} {'':<10} {'':<10} {total_allocated:<10.0f} {overall_met:<10.1f}%")
        print(f"\nTotal Cost: Rs. {total_cost:.2f}")
    
    def compare_strategies(self, greedy_alloc, greedy_cost, dp_alloc, dp_cost):
        """Compare Greedy vs DP strategies."""
        print("\n" + "="*100)
        print("STRATEGY COMPARISON")
        print("="*100)
        
        savings = greedy_cost - dp_cost
        savings_percent = (savings / greedy_cost * 100) if greedy_cost > 0 else 0
        
        print(f"\n{'Metric':<30} {'Greedy':<20} {'Dynamic Programming':<20} {'Difference':<20}")
        print("-"*100)
        print(f"{'Total Cost (Rs.)':<30} {greedy_cost:<20.2f} {dp_cost:<20.2f} {savings:<20.2f}")
        print(f"{'Cost Efficiency':<30} {'Fast':<20} {'Optimal':<20} {f'{savings_percent:.1f}%':<20}")
        print(f"{'Time Complexity':<30} {'O(d)':<20} {'O(S×H×D×d)':<20} {'Much Slower':<20}")
        print(f"{'Space Complexity':<30} {'O(d)':<20} {'O(S×H×D×d)':<20} {'Much Higher':<20}")
        print(f"{'Practical Use':<30} {'✓ Real-time':<20} {'✗ Offline':<20} {'---':<20}")
        
        print("\n" + "="*100)
        print("CONCLUSION")
        print("="*100)
        print(f"For this problem:")
        print(f"  • Greedy saves Rs. {abs(savings):.2f} ({abs(savings_percent):.1f}%)")
        print(f"  • DP is {'BETTER (saves money)' if dp_cost < greedy_cost else 'WORSE (costs more)'}")
        print(f"  • Greedy is {'SUFFICIENT' if abs(savings_percent) < 5 else 'INADEQUATE'} for practical use")
        print("="*100 + "\n")


# Test data - 24 hours of demand
hourly_demand = {
    0: {"A": 20, "B": 15, "C": 25},
    1: {"A": 22, "B": 16, "C": 28},
    2: {"A": 18, "B": 14, "C": 22},
    3: {"A": 20, "B": 15, "C": 24},
    4: {"A": 21, "B": 17, "C": 26},
    5: {"A": 23, "B": 18, "C": 29},
    6: {"A": 20, "B": 15, "C": 25},
    7: {"A": 27, "B": 22, "C": 32},
    8: {"A": 29, "B": 24, "C": 34},
    9: {"A": 31, "B": 26, "C": 36},
    10: {"A": 33, "B": 28, "C": 38},
    11: {"A": 35, "B": 30, "C": 40},
    12: {"A": 37, "B": 32, "C": 42},
    13: {"A": 39, "B": 34, "C": 44},
    14: {"A": 41, "B": 36, "C": 46},
    15: {"A": 43, "B": 38, "C": 48},
    16: {"A": 45, "B": 40, "C": 50},
    17: {"A": 47, "B": 42, "C": 52},
    18: {"A": 49, "B": 44, "C": 54},
    19: {"A": 51, "B": 46, "C": 56},
    20: {"A": 53, "B": 48, "C": 58},
    21: {"A": 55, "B": 50, "C": 60},
    22: {"A": 57, "B": 52, "C": 62},
    23: {"A": 59, "B": 54, "C": 64}
}

# Run comparison
print("\nTesting Hour 6 (Sufficient Supply)")
obj = SmartGridLoadBalancer(hourly_demand, 17)
