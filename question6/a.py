# Graph representation (State Space)
graph = {
    'A': ['B', 'C'],
    'B': ['D', 'E'],
    'C': ['F'],
    'D': [],
    'E': ['G'],   # G = Goal (Red)
    'F': [],
    'G': []
}

start = 'A'   # Blue node
goal = 'G'    # Red node

def dfs(start, goal):
    OPEN = [start]      # Stack
    CLOSED = set()      # Visited nodes

    while OPEN:
        node = OPEN.pop()

        if node == goal:
            print("Goal reached:", node)
            return

        CLOSED.add(node)

        for neighbor in graph[node]:
            if neighbor not in OPEN and neighbor not in CLOSED:
                OPEN.append(neighbor)

    print("Goal not reachable")

dfs(start, goal)
