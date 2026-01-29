from collections import deque

# State space (graph)
graph = {
    'A': ['B', 'C'],
    'B': ['D', 'E'],
    'C': ['F'],
    'D': [],
    'E': ['G'],   # Goal
    'F': [],
    'G': []
}

start = 'A'   # Blue node
goal = 'G'    # Red node

def bfs(start, goal):
    OPEN = deque([start])   # Queue (FIFO)
    CLOSED = set()

    while OPEN:
        node = OPEN.popleft()

        if node == goal:
            print("Goal reached:", node)
            return

        CLOSED.add(node)

        for neighbor in graph[node]:
            if neighbor not in OPEN and neighbor not in CLOSED:
                OPEN.append(neighbor)

    print("Goal not reachable")

bfs(start, goal)
