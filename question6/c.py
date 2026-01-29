import heapq

# Graph with distances
graph = {
    'A': {'B': 2, 'C': 4},
    'B': {'D': 7, 'E': 3},
    'C': {'F': 5},
    'D': {},
    'E': {'G': 2},   # Goal
    'F': {},
    'G': {}
}

# Heuristic (estimated distance to goal)
heuristic = {
    'A': 6, 'B': 4, 'C': 5,
    'D': 7, 'E': 2, 'F': 6, 'G': 0
}

start = 'A'
goal = 'G'

def a_star(start, goal):
    OPEN = [(heuristic[start], 0, start)]
    CLOSED = set()

    while OPEN:
        f, g, node = heapq.heappop(OPEN)

        if node == goal:
            print("Goal reached:", node)
            return

        CLOSED.add(node)

        for neighbor, cost in graph[node].items():
            if neighbor not in CLOSED:
                new_g = g + cost
                new_f = new_g + heuristic[neighbor]
                heapq.heappush(OPEN, (new_f, new_g, neighbor))

    print("Goal not reachable")

a_star(start, goal)
